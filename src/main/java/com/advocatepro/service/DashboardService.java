package com.advocatepro.service;

import com.advocatepro.dto.AppointmentDtos.AppointmentView;
import com.advocatepro.dto.HearingDtos.HearingView;
import com.advocatepro.entity.*;
import com.advocatepro.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    private final UserRepository users;
    private final LegalCaseRepository cases;
    private final HearingRepository hearings;
    private final AppointmentRepository appointments;
    private final PaymentRepository payments;
    private final CaseInquiryRepository inquiries;
    private final ContactMessageRepository messages;
    private final AdvocateRepository advocates;
    private final BlogPostRepository blog;
    private final DocumentRepository documents;

    public DashboardService(UserRepository users, LegalCaseRepository cases, HearingRepository hearings,
                            AppointmentRepository appointments, PaymentRepository payments,
                            CaseInquiryRepository inquiries, ContactMessageRepository messages,
                            AdvocateRepository advocates, BlogPostRepository blog, DocumentRepository documents) {
        this.users = users;
        this.cases = cases;
        this.hearings = hearings;
        this.appointments = appointments;
        this.payments = payments;
        this.inquiries = inquiries;
        this.messages = messages;
        this.advocates = advocates;
        this.blog = blog;
        this.documents = documents;
    }

    public Map<String, Object> summary() {
        Map<String, Object> m = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        m.put("totalClients", users.countByRole(Role.CLIENT));
        m.put("totalCases", cases.count());
        m.put("activeCases", cases.countByStatusIn(List.of(Enums.CaseStatus.NEW, Enums.CaseStatus.OPEN,
                Enums.CaseStatus.IN_PROGRESS, Enums.CaseStatus.HEARING_SCHEDULED, Enums.CaseStatus.ON_HOLD)));
        m.put("upcomingHearings", hearings.countByHearingDateGreaterThanEqualAndStatus(today, Enums.HearingStatus.SCHEDULED));
        m.put("pendingAppointments", appointments.countByStatus(Enums.AppointmentStatus.PENDING));
        m.put("newInquiries", inquiries.countByStatus(Enums.InquiryStatus.NEW));
        m.put("newMessages", messages.countByStatus(Enums.MessageStatus.NEW));
        m.put("advocates", advocates.count());
        m.put("staff", users.countByRole(Role.STAFF) + users.countByRole(Role.ADVOCATE) + users.countByRole(Role.SUPER_ADMIN));
        m.put("blogPosts", blog.count());
        m.put("documents", documents.count());
        m.put("revenuePaid", payments.sumByStatus(Enums.PaymentStatus.PAID));
        m.put("revenuePending", payments.sumByStatus(Enums.PaymentStatus.PENDING));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        cases.countByStatus().forEach(r -> byStatus.put(String.valueOf(r[0]), ((Number) r[1]).longValue()));
        m.put("casesByStatus", byStatus);
        Map<String, Long> byType = new LinkedHashMap<>();
        cases.countByType().forEach(r -> byType.put(r[0] == null || String.valueOf(r[0]).isBlank() ? "Other" : String.valueOf(r[0]),
                ((Number) r[1]).longValue()));
        m.put("casesByType", byType);

        YearMonth start = YearMonth.now().minusMonths(5);
        Map<String, BigDecimal> revenue = new LinkedHashMap<>();
        Map<String, Long> appts = new LinkedHashMap<>();
        for (int i = 0; i < 6; i++) {
            revenue.put(start.plusMonths(i).toString(), BigDecimal.ZERO);
            appts.put(start.plusMonths(i).toString(), 0L);
        }
        payments.findByStatusAndPaidDateGreaterThanEqual(Enums.PaymentStatus.PAID, start.atDay(1)).forEach(p ->
                revenue.computeIfPresent(YearMonth.from(p.getPaidDate()).toString(), (k, v) -> v.add(p.getAmount())));
        appointments.findByCreatedAtGreaterThanEqual(start.atDay(1).atStartOfDay()).forEach(a ->
                appts.computeIfPresent(YearMonth.from(a.getCreatedAt()).toString(), (k, v) -> v + 1));
        m.put("monthlyRevenue", revenue);
        m.put("monthlyAppointments", appts);

        m.put("nextHearings", hearings.findByHearingDateGreaterThanEqualAndStatusOrderByHearingDateAsc(today, Enums.HearingStatus.SCHEDULED)
                .stream().limit(6).map(HearingView::from).toList());
        m.put("recentAppointments", appointments.findAllByOrderByPreferredDateDescCreatedAtDesc().stream()
                .filter(a -> a.getStatus() == Enums.AppointmentStatus.PENDING).limit(6).map(AppointmentView::from).toList());
        return m;
    }
}
