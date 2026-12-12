package com.advocatepro.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "cases", indexes = {
        @Index(name = "idx_cases_client", columnList = "client_id"),
        @Index(name = "idx_cases_status", columnList = "status")})
public class LegalCase extends BaseEntity {
    @Column(nullable = false, unique = true, length = 40)
    private String caseNumber;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(length = 60)
    private String caseType;
    @Column(length = 160)
    private String courtName;
    @Column(length = 160)
    private String opposingParty;
    @Column(columnDefinition = "TEXT")
    private String description;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Enums.CaseStatus status = Enums.CaseStatus.NEW;
    private LocalDate filingDate;
    @Column(precision = 12, scale = 2)
    private BigDecimal feeAmount;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "client_id", nullable = false)
    private User client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "advocate_id")
    private Advocate advocate;

    public String getCaseNumber() { return caseNumber; }
    public void setCaseNumber(String v) { this.caseNumber = v; }
    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public String getCaseType() { return caseType; }
    public void setCaseType(String v) { this.caseType = v; }
    public String getCourtName() { return courtName; }
    public void setCourtName(String v) { this.courtName = v; }
    public String getOpposingParty() { return opposingParty; }
    public void setOpposingParty(String v) { this.opposingParty = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { this.description = v; }
    public Enums.CaseStatus getStatus() { return status; }
    public void setStatus(Enums.CaseStatus v) { this.status = v; }
    public LocalDate getFilingDate() { return filingDate; }
    public void setFilingDate(LocalDate v) { this.filingDate = v; }
    public BigDecimal getFeeAmount() { return feeAmount; }
    public void setFeeAmount(BigDecimal v) { this.feeAmount = v; }
    public User getClient() { return client; }
    public void setClient(User v) { this.client = v; }
    public Advocate getAdvocate() { return advocate; }
    public void setAdvocate(Advocate v) { this.advocate = v; }
}
