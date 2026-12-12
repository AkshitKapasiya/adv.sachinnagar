package com.advocatepro.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "payments")
public class Payment extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "client_id", nullable = false)
    private User client;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "case_id")
    private LegalCase legalCase;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;
    @Column(length = 200)
    private String description;
    @Column(length = 40)
    private String method;
    @Column(length = 80)
    private String referenceNo;
    @Column(length = 40)
    private String invoiceNo;
    private LocalDate dueDate;
    private LocalDate paidDate;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.PaymentStatus status = Enums.PaymentStatus.PENDING;

    public User getClient() { return client; }
    public void setClient(User v) { this.client = v; }
    public LegalCase getLegalCase() { return legalCase; }
    public void setLegalCase(LegalCase v) { this.legalCase = v; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal v) { this.amount = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { this.description = v; }
    public String getMethod() { return method; }
    public void setMethod(String v) { this.method = v; }
    public String getReferenceNo() { return referenceNo; }
    public void setReferenceNo(String v) { this.referenceNo = v; }
    public String getInvoiceNo() { return invoiceNo; }
    public void setInvoiceNo(String v) { this.invoiceNo = v; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate v) { this.dueDate = v; }
    public LocalDate getPaidDate() { return paidDate; }
    public void setPaidDate(LocalDate v) { this.paidDate = v; }
    public Enums.PaymentStatus getStatus() { return status; }
    public void setStatus(Enums.PaymentStatus v) { this.status = v; }
}
