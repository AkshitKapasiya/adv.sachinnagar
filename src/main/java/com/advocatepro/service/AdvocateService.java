package com.advocatepro.service;

import com.advocatepro.dto.AdvocateDtos.*;
import com.advocatepro.entity.Advocate;
import com.advocatepro.entity.Role;
import com.advocatepro.entity.User;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.AdvocateRepository;
import com.advocatepro.repository.AppointmentRepository;
import com.advocatepro.repository.LegalCaseRepository;
import com.advocatepro.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class AdvocateService {
    private final AdvocateRepository repo;
    private final UserRepository users;
    private final LegalCaseRepository cases;
    private final AppointmentRepository appointments;

    public AdvocateService(AdvocateRepository repo, UserRepository users, LegalCaseRepository cases,
                           AppointmentRepository appointments) {
        this.repo = repo;
        this.users = users;
        this.cases = cases;
        this.appointments = appointments;
    }

    @Transactional(readOnly = true)
    public List<AdvocateView> publicList() {
        return repo.findByActiveTrueOrderByDisplayOrderAscIdAsc().stream()
                .map(a -> AdvocateView.from(a).publicView()).toList();
    }

    @Transactional(readOnly = true)
    public AdvocateView publicGet(Long id) {
        Advocate a = find(id);
        if (!a.isActive()) throw ApiException.notFound("Advocate");
        return AdvocateView.from(a).publicView();
    }

    @Transactional(readOnly = true)
    public List<AdvocateView> list() {
        return repo.findAllByOrderByDisplayOrderAscIdAsc().stream().map(AdvocateView::from).toList();
    }

    public AdvocateView create(AdvocateRequest req) {
        Advocate a = new Advocate();
        apply(a, req);
        return AdvocateView.from(repo.save(a));
    }

    public AdvocateView update(Long id, AdvocateRequest req) {
        Advocate a = find(id);
        apply(a, req);
        return AdvocateView.from(a);
    }

    public void delete(Long id) {
        Advocate a = find(id);
        cases.findByAdvocateIdOrderByCreatedAtDesc(id).forEach(c -> c.setAdvocate(null));
        appointments.findAll().stream()
                .filter(ap -> ap.getAdvocate() != null && ap.getAdvocate().getId().equals(id))
                .forEach(ap -> ap.setAdvocate(null));
        repo.delete(a);
    }

    public Advocate find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Advocate"));
    }

    private void apply(Advocate a, AdvocateRequest r) {
        a.setNameEn(r.nameEn().trim());
        a.setNameHi(r.nameHi());
        a.setDesignationEn(r.designationEn());
        a.setDesignationHi(r.designationHi());
        a.setSpecializationEn(r.specializationEn());
        a.setSpecializationHi(r.specializationHi());
        a.setBioEn(r.bioEn());
        a.setBioHi(r.bioHi());
        a.setEmail(r.email());
        a.setPhone(r.phone());
        a.setBarRegistrationNo(r.barRegistrationNo());
        a.setExperienceYears(r.experienceYears());
        a.setPhotoUrl(r.photoUrl());
        a.setFeatured(Boolean.TRUE.equals(r.featured()));
        a.setActive(r.active() == null || r.active());
        a.setDisplayOrder(r.displayOrder() == null ? 0 : r.displayOrder());
        if (r.userId() != null) {
            User u = users.findById(r.userId()).orElseThrow(() -> ApiException.notFound("User"));
            if (u.getRole() != Role.ADVOCATE && u.getRole() != Role.SUPER_ADMIN) {
                throw ApiException.badRequest("Linked account must have the ADVOCATE or SUPER_ADMIN role");
            }
            repo.findByUserId(u.getId()).filter(o -> !o.getId().equals(a.getId()))
                    .ifPresent(o -> { throw ApiException.conflict("That account is already linked to another advocate profile"); });
            a.setUser(u);
        } else {
            a.setUser(null);
        }
    }
}
