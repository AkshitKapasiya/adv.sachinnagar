package com.advocatepro.service;

import com.advocatepro.dto.CaseDtos.*;
import com.advocatepro.entity.*;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
@Transactional
public class CaseService {
    private final LegalCaseRepository repo;
    private final UserRepository users;
    private final AdvocateRepository advocates;
    private final HearingRepository hearings;
    private final PaymentRepository payments;
    private final DocumentService documents;
    private final NotificationService notifications;

    public CaseService(LegalCaseRepository repo, UserRepository users, AdvocateRepository advocates,
                       HearingRepository hearings, PaymentRepository payments, DocumentService documents,
                       NotificationService notifications) {
        this.repo = repo;
        this.users = users;
        this.advocates = advocates;
        this.hearings = hearings;
        this.payments = payments;
        this.documents = documents;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<CaseView> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(CaseView::from).toList();
    }

    @Transactional(readOnly = true)
    public CaseView get(Long id) {
        return CaseView.from(find(id));
    }

    public CaseView create(CaseRequest req) {
        LegalCase c = new LegalCase();
        String number = blank(req.caseNumber()) ? nextCaseNumber() : req.caseNumber().trim();
        if (repo.existsByCaseNumber(number)) throw ApiException.conflict("Case number already exists");
        c.setCaseNumber(number);
        apply(c, req);
        repo.save(c);
        notifications.notify(c.getClient(), "New case opened: " + c.getCaseNumber(),
                "Your case \"" + c.getTitle() + "\" has been registered with status " + c.getStatus() + ".",
                "CASE", "cases");
        return CaseView.from(c);
    }

    public CaseView update(Long id, CaseRequest req) {
        LegalCase c = find(id);
        Enums.CaseStatus before = c.getStatus();
        if (!blank(req.caseNumber()) && !req.caseNumber().trim().equals(c.getCaseNumber())) {
            if (repo.existsByCaseNumber(req.caseNumber().trim())) throw ApiException.conflict("Case number already exists");
            c.setCaseNumber(req.caseNumber().trim());
        }
        apply(c, req);
        if (before != c.getStatus()) {
            notifications.notify(c.getClient(), "Case status updated: " + c.getCaseNumber(),
                    "Status changed from " + before + " to " + c.getStatus() + ".", "CASE", "cases");
        }
        return CaseView.from(c);
    }

    public void delete(Long id) {
        LegalCase c = find(id);
        hearings.deleteByLegalCaseId(id);
        payments.findByLegalCaseId(id).forEach(p -> p.setLegalCase(null));
        documents.deleteForCase(id);
        repo.delete(c);
    }

    public LegalCase find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Case"));
    }

    private void apply(LegalCase c, CaseRequest r) {
        User client = users.findById(r.clientId()).orElseThrow(() -> ApiException.notFound("Client"));
        if (client.getRole() != Role.CLIENT) throw ApiException.badRequest("Selected user is not a client");
        c.setClient(client);
        c.setAdvocate(r.advocateId() == null ? null
                : advocates.findById(r.advocateId()).orElseThrow(() -> ApiException.notFound("Advocate")));
        c.setTitle(r.title().trim());
        c.setCaseType(r.caseType());
        c.setCourtName(r.courtName());
        c.setOpposingParty(r.opposingParty());
        c.setDescription(r.description());
        if (r.status() != null) c.setStatus(r.status());
        c.setFilingDate(r.filingDate());
        c.setFeeAmount(r.feeAmount());
    }

    private String nextCaseNumber() {
        String n;
        do {
            n = "AP-" + Year.now().getValue() + "-" + ThreadLocalRandom.current().nextInt(10000, 99999);
        } while (repo.existsByCaseNumber(n));
        return n;
    }

    private static boolean blank(String s) { return s == null || s.isBlank(); }
}
