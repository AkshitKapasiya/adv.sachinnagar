package com.advocatepro.service;

import com.advocatepro.dto.CaseDtos.CaseView;
import com.advocatepro.dto.HearingDtos.HearingView;
import com.advocatepro.dto.PaymentDtos.PaymentView;
import com.advocatepro.entity.Enums;
import com.advocatepro.entity.LegalCase;
import com.advocatepro.entity.Payment;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Every query is scoped to the authenticated client's id, so a client can never read another client's data. */
@Service
@Transactional(readOnly = true)
public class PortalService {
    private final LegalCaseRepository cases;
    private final HearingRepository hearings;
    private final PaymentRepository payments;
    private final NotificationRepository notifications;
    private final DocumentRepository documents;

    public PortalService(LegalCaseRepository cases, HearingRepository hearings, PaymentRepository payments,
                         NotificationRepository notifications, DocumentRepository documents) {
        this.cases = cases;
        this.hearings = hearings;
        this.payments = payments;
        this.notifications = notifications;
        this.documents = documents;
    }

    public List<CaseView> cases(Long clientId) {
        return cases.findByClientIdOrderByCreatedAtDesc(clientId).stream().map(CaseView::from).toList();
    }

    public Map<String, Object> caseDetail(Long clientId, Long caseId) {
        LegalCase c = cases.findById(caseId).orElseThrow(() -> ApiException.notFound("Case"));
        if (!c.getClient().getId().equals(clientId)) throw ApiException.notFound("Case");
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("case", CaseView.from(c));
        m.put("hearings", hearings.findByLegalCaseIdOrderByHearingDateDesc(caseId).stream().map(HearingView::from).toList());
        return m;
    }

    public List<HearingView> hearings(Long clientId) {
        return hearings.findByLegalCaseClientIdOrderByHearingDateDesc(clientId).stream().map(HearingView::from).toList();
    }

    public List<PaymentView> payments(Long clientId) {
        return payments.findByClientIdOrderByCreatedAtDesc(clientId).stream().map(PaymentView::from).toList();
    }

    public Map<String, Object> summary(Long clientId) {
        var myCases = cases.findByClientIdOrderByCreatedAtDesc(clientId);
        var myPayments = payments.findByClientIdOrderByCreatedAtDesc(clientId);
        LocalDate today = LocalDate.now();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalCases", myCases.size());
        m.put("activeCases", myCases.stream().filter(c -> c.getStatus() != Enums.CaseStatus.CLOSED
                && c.getStatus() != Enums.CaseStatus.WON && c.getStatus() != Enums.CaseStatus.SETTLED).count());
        var upcoming = hearings.findByLegalCaseClientIdOrderByHearingDateDesc(clientId).stream()
                .filter(h -> !h.getHearingDate().isBefore(today) && h.getStatus() == Enums.HearingStatus.SCHEDULED)
                .sorted(Comparator.comparing(h -> h.getHearingDate()))
                .map(HearingView::from).toList();
        m.put("upcomingHearings", upcoming.size());
        m.put("nextHearing", upcoming.isEmpty() ? null : upcoming.get(0));
        m.put("documents", documents.findByClientIdAndVisibleToClientTrueOrderByCreatedAtDesc(clientId).size());
        m.put("unreadNotifications", notifications.countByUserIdAndReadFalse(clientId));
        m.put("amountPaid", myPayments.stream().filter(p -> p.getStatus() == Enums.PaymentStatus.PAID)
                .map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        m.put("amountDue", myPayments.stream().filter(p -> p.getStatus() == Enums.PaymentStatus.PENDING
                || p.getStatus() == Enums.PaymentStatus.PARTIAL).map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        return m;
    }
}
