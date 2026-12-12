package com.advocatepro.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "case_inquiries")
public class CaseInquiry extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, length = 160)
    private String email;
    @Column(nullable = false, length = 30)
    private String phone;
    @Column(length = 80)
    private String city;
    @Column(nullable = false, length = 60)
    private String caseType;
    @Column(length = 30)
    private String urgency;
    @Column(length = 160)
    private String opposingParty;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String details;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.InquiryStatus status = Enums.InquiryStatus.NEW;
    @Column(columnDefinition = "TEXT")
    private String adminNotes;

    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getCity() { return city; }
    public void setCity(String v) { this.city = v; }
    public String getCaseType() { return caseType; }
    public void setCaseType(String v) { this.caseType = v; }
    public String getUrgency() { return urgency; }
    public void setUrgency(String v) { this.urgency = v; }
    public String getOpposingParty() { return opposingParty; }
    public void setOpposingParty(String v) { this.opposingParty = v; }
    public String getDetails() { return details; }
    public void setDetails(String v) { this.details = v; }
    public Enums.InquiryStatus getStatus() { return status; }
    public void setStatus(Enums.InquiryStatus v) { this.status = v; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String v) { this.adminNotes = v; }
}
