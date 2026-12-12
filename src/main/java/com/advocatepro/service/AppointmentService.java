package com.advocatepro.service;

import com.advocatepro.dto.AppointmentDtos.*;
import com.advocatepro.entity.*;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.AdvocateRepository;
import com.advocatepro.repository.AppointmentRepository;
import com.advocatepro.repository.UserRepository;
import com.advocatepro.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class AppointmentService {
    private final AppointmentRepository repo;
    private final AdvocateRepository advocates;
    private final UserRepository users;
    private final NotificationService notifications;

    public AppointmentService(AppointmentRepository repo, AdvocateRepository advocates, UserRepository users,
                              NotificationService notifications) {
        this.repo = repo;
        this.advocates = advocates;
        this.users = users;
        this.notifications = notifications;
    }

    /** Public booking. Linked to the client account when a logged-in client books. */
    public AppointmentView book(AppointmentRequest req, UserPrincipal caller) {
        if (req.preferredDate().isBefore(LocalDate.now())) throw ApiException.badRequest("Preferred date cannot be in the past");
        if (req.preferredDate().isAfter(LocalDate.now().plusMonths(6))) throw ApiException.badRequest("Please choose a date within the next 6 months");
        Appointment a = new Appointment();
        applyBasic(a, req);
        a.setStatus(Enums.AppointmentStatus.PENDING);
        if (caller != null && caller.isClient()) {
            a.setClient(users.findById(caller.getId()).orElse(null));
        }
        repo.save(a);
        notifications.notifyStaff("New appointment request",
                a.getFullName() + " requested a consultation on " + a.getPreferredDate()
                        + (a.getPracticeArea() != null ? " (" + a.getPracticeArea() + ")" : ""), "APPOINTMENT", "appointments");
        if (a.getClient() != null) {
            notifications.notify(a.getClient(), "Appointment request received",
                    "We received your request for " + a.getPreferredDate() + ". We will confirm shortly.", "APPOINTMENT", "appointments");
        }
        return AppointmentView.from(a);
    }

    @Transactional(readOnly = true)
    public List<AppointmentView> list() {
        return repo.findAllByOrderByPreferredDateDescCreatedAtDesc().stream().map(AppointmentView::from).toList();
    }

    /** Appointments that belong to this client account (booked while logged in, or linked by staff). */
    @Transactional(readOnly = true)
    public List<AppointmentView> forClient(Long clientId) {
        return repo.findByClientId(clientId).stream()
                .sorted((x, y) -> y.getPreferredDate().compareTo(x.getPreferredDate()))
                .map(a -> AppointmentView.from(a).forClient()).toList();
    }

    public AppointmentView create(AppointmentRequest req) {
        Appointment a = new Appointment();
        applyBasic(a, req);
        applyAdmin(a, req);
        users.findByEmailIgnoreCase(req.email().trim()).filter(u -> u.getRole() == Role.CLIENT).ifPresent(a::setClient);
        repo.save(a);
        if (a.getClient() != null) {
            notifications.notify(a.getClient(), "Appointment scheduled",
                    "A consultation has been scheduled for " + a.getPreferredDate() + ".", "APPOINTMENT", "appointments");
        }
        return AppointmentView.from(a);
    }

    public AppointmentView update(Long id, AppointmentRequest req) {
        Appointment a = find(id);
        var before = a.getStatus();
        applyBasic(a, req);
        applyAdmin(a, req);
        if (before != a.getStatus() && a.getClient() != null) {
            notifications.notify(a.getClient(), "Appointment " + a.getStatus().name().toLowerCase(),
                    "Your consultation on " + a.getPreferredDate()
                            + (a.getPreferredTime() != null ? " at " + a.getPreferredTime() : "") + " is " + a.getStatus() + ".",
                    "APPOINTMENT", "appointments");
        }
        return AppointmentView.from(a);
    }

    public void delete(Long id) {
        repo.delete(find(id));
    }

    private Appointment find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Appointment"));
    }

    private void applyBasic(Appointment a, AppointmentRequest r) {
        a.setFullName(r.fullName().trim());
        a.setEmail(r.email().trim().toLowerCase());
        a.setPhone(r.phone().trim());
        a.setPracticeArea(r.practiceArea());
        a.setPreferredDate(r.preferredDate());
        a.setPreferredTime(r.preferredTime());
        a.setMode(r.mode() == null || r.mode().isBlank() ? "IN_PERSON" : r.mode());
        a.setMessage(r.message());
        a.setAdvocate(r.advocateId() == null ? null
                : advocates.findById(r.advocateId()).orElseThrow(() -> ApiException.notFound("Advocate")));
    }

    private void applyAdmin(Appointment a, AppointmentRequest r) {
        if (r.status() != null) a.setStatus(r.status());
        a.setAdminNotes(r.adminNotes());
    }
}
