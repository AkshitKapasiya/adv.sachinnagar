package com.advocatepro.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "appointments", indexes = @Index(name = "idx_appt_date", columnList = "preferredDate"))
public class Appointment extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, length = 160)
    private String email;
    @Column(nullable = false, length = 30)
    private String phone;
    @Column(length = 60)
    private String practiceArea;
    @Column(nullable = false)
    private LocalDate preferredDate;
    private LocalTime preferredTime;
    @Column(length = 20)
    private String mode;
    @Column(columnDefinition = "TEXT")
    private String message;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.AppointmentStatus status = Enums.AppointmentStatus.PENDING;
    @Column(columnDefinition = "TEXT")
    private String adminNotes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private User client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "advocate_id")
    private Advocate advocate;

    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getPracticeArea() { return practiceArea; }
    public void setPracticeArea(String v) { this.practiceArea = v; }
    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate v) { this.preferredDate = v; }
    public LocalTime getPreferredTime() { return preferredTime; }
    public void setPreferredTime(LocalTime v) { this.preferredTime = v; }
    public String getMode() { return mode; }
    public void setMode(String v) { this.mode = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { this.message = v; }
    public Enums.AppointmentStatus getStatus() { return status; }
    public void setStatus(Enums.AppointmentStatus v) { this.status = v; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String v) { this.adminNotes = v; }
    public User getClient() { return client; }
    public void setClient(User v) { this.client = v; }
    public Advocate getAdvocate() { return advocate; }
    public void setAdvocate(Advocate v) { this.advocate = v; }
}
