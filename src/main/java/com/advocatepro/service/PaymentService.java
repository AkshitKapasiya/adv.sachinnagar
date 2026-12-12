package com.advocatepro.service;

import com.advocatepro.dto.PaymentDtos.*;
import com.advocatepro.entity.*;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.LegalCaseRepository;
import com.advocatepro.repository.PaymentRepository;
import com.advocatepro.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/** Payment records (fees, invoices). No online gateway is wired in; see README. */
@Service
@Transactional
public class PaymentService {
    private final PaymentRepository repo;
    private final UserRepository users;
    private final LegalCaseRepository cases;
    private final NotificationService notifications;

    public PaymentService(PaymentRepository repo, UserRepository users, LegalCaseRepository cases,
                          NotificationService notifications) {
        this.repo = repo;
        this.users = users;
        this.cases = cases;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<PaymentView> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(PaymentView::from).toList();
    }

    public PaymentView create(PaymentRequest req) {
        Payment p = new Payment();
        apply(p, req);
        if (p.getInvoiceNo() == null || p.getInvoiceNo().isBlank()) {
            p.setInvoiceNo("INV-" + LocalDate.now().getYear() + "-" + (System.currentTimeMillis() % 1_000_000));
        }
        repo.save(p);
        notifications.notify(p.getClient(), "New invoice " + p.getInvoiceNo(),
                "Invoice " + p.getInvoiceNo() + " for Rs. " + p.getAmount() + " is " + p.getStatus() + ".", "PAYMENT", "payments");
        return PaymentView.from(p);
    }

    public PaymentView update(Long id, PaymentRequest req) {
        Payment p = find(id);
        var before = p.getStatus();
        apply(p, req);
        if (before != p.getStatus()) {
            notifications.notify(p.getClient(), "Payment status updated",
                    "Invoice " + p.getInvoiceNo() + " is now " + p.getStatus() + ".", "PAYMENT", "payments");
        }
        return PaymentView.from(p);
    }

    public void delete(Long id) {
        repo.delete(find(id));
    }

    private Payment find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Payment"));
    }

    private void apply(Payment p, PaymentRequest r) {
        User client = users.findById(r.clientId()).orElseThrow(() -> ApiException.notFound("Client"));
        if (client.getRole() != Role.CLIENT) throw ApiException.badRequest("Selected user is not a client");
        LegalCase c = null;
        if (r.caseId() != null) {
            c = cases.findById(r.caseId()).orElseThrow(() -> ApiException.notFound("Case"));
            if (!c.getClient().getId().equals(client.getId())) throw ApiException.badRequest("Case does not belong to this client");
        }
        p.setClient(client);
        p.setLegalCase(c);
        p.setAmount(r.amount());
        p.setDescription(r.description());
        p.setMethod(r.method());
        p.setReferenceNo(r.referenceNo());
        if (r.invoiceNo() != null && !r.invoiceNo().isBlank()) p.setInvoiceNo(r.invoiceNo().trim());
        p.setDueDate(r.dueDate());
        if (r.status() != null) p.setStatus(r.status());
        p.setPaidDate(r.paidDate() == null && p.getStatus() == Enums.PaymentStatus.PAID ? LocalDate.now() : r.paidDate());
    }
}
