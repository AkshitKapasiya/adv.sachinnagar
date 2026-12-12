package com.advocatepro.service;

import com.advocatepro.dto.InquiryDtos.*;
import com.advocatepro.entity.CaseInquiry;
import com.advocatepro.entity.Enums;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.CaseInquiryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class InquiryService {
    private final CaseInquiryRepository repo;
    private final NotificationService notifications;

    public InquiryService(CaseInquiryRepository repo, NotificationService notifications) {
        this.repo = repo;
        this.notifications = notifications;
    }

    public InquiryView submit(InquiryRequest r) {
        CaseInquiry i = new CaseInquiry();
        apply(i, r);
        i.setStatus(Enums.InquiryStatus.NEW);
        repo.save(i);
        notifications.notifyStaff("New case inquiry", i.getFullName() + " - " + i.getCaseType()
                + (i.getUrgency() != null ? " (" + i.getUrgency() + ")" : ""), "INQUIRY", "inquiries");
        return InquiryView.from(i);
    }

    @Transactional(readOnly = true)
    public List<InquiryView> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(InquiryView::from).toList();
    }

    public InquiryView update(Long id, InquiryRequest r) {
        CaseInquiry i = repo.findById(id).orElseThrow(() -> ApiException.notFound("Inquiry"));
        apply(i, r);
        if (r.status() != null) i.setStatus(r.status());
        i.setAdminNotes(r.adminNotes());
        return InquiryView.from(i);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw ApiException.notFound("Inquiry");
        repo.deleteById(id);
    }

    private void apply(CaseInquiry i, InquiryRequest r) {
        i.setFullName(r.fullName().trim());
        i.setEmail(r.email().trim().toLowerCase());
        i.setPhone(r.phone().trim());
        i.setCity(r.city());
        i.setCaseType(r.caseType());
        i.setUrgency(r.urgency());
        i.setOpposingParty(r.opposingParty());
        i.setDetails(r.details());
    }
}
