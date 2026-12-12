package com.advocatepro.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "hearings", indexes = @Index(name = "idx_hearings_date", columnList = "hearingDate"))
public class Hearing extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "case_id", nullable = false)
    private LegalCase legalCase;
    @Column(nullable = false)
    private LocalDate hearingDate;
    private LocalTime hearingTime;
    @Column(length = 160)
    private String courtName;
    @Column(length = 40)
    private String courtRoom;
    @Column(length = 120)
    private String judgeName;
    @Column(length = 200)
    private String purpose;
    @Column(columnDefinition = "TEXT")
    private String notes;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.HearingStatus status = Enums.HearingStatus.SCHEDULED;
    private LocalDate nextHearingDate;

    public LegalCase getLegalCase() { return legalCase; }
    public void setLegalCase(LegalCase v) { this.legalCase = v; }
    public LocalDate getHearingDate() { return hearingDate; }
    public void setHearingDate(LocalDate v) { this.hearingDate = v; }
    public LocalTime getHearingTime() { return hearingTime; }
    public void setHearingTime(LocalTime v) { this.hearingTime = v; }
    public String getCourtName() { return courtName; }
    public void setCourtName(String v) { this.courtName = v; }
    public String getCourtRoom() { return courtRoom; }
    public void setCourtRoom(String v) { this.courtRoom = v; }
    public String getJudgeName() { return judgeName; }
    public void setJudgeName(String v) { this.judgeName = v; }
    public String getPurpose() { return purpose; }
    public void setPurpose(String v) { this.purpose = v; }
    public String getNotes() { return notes; }
    public void setNotes(String v) { this.notes = v; }
    public Enums.HearingStatus getStatus() { return status; }
    public void setStatus(Enums.HearingStatus v) { this.status = v; }
    public LocalDate getNextHearingDate() { return nextHearingDate; }
    public void setNextHearingDate(LocalDate v) { this.nextHearingDate = v; }
}
