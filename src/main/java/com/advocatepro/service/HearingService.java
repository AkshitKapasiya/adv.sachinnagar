package com.advocatepro.service;

import com.advocatepro.dto.HearingDtos.*;
import com.advocatepro.entity.*;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.HearingRepository;
import com.advocatepro.repository.LegalCaseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class HearingService {
    private final HearingRepository repo;
    private final LegalCaseRepository cases;
    private final NotificationService notifications;

    public HearingService(HearingRepository repo, LegalCaseRepository cases, NotificationService notifications) {
        this.repo = repo;
        this.cases = cases;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<HearingView> list() {
        return repo.findAllByOrderByHearingDateDesc().stream().map(HearingView::from).toList();
    }

    public HearingView create(HearingRequest req) {
        Hearing h = new Hearing();
        apply(h, req);
        repo.save(h);
        LegalCase c = h.getLegalCase();
        if (h.getStatus() == Enums.HearingStatus.SCHEDULED
                && (c.getStatus() == Enums.CaseStatus.NEW || c.getStatus() == Enums.CaseStatus.OPEN
                || c.getStatus() == Enums.CaseStatus.IN_PROGRESS)) {
            c.setStatus(Enums.CaseStatus.HEARING_SCHEDULED);
        }
        notifications.notify(c.getClient(), "Hearing scheduled: " + c.getCaseNumber(),
                "Hearing on " + h.getHearingDate() + (h.getHearingTime() != null ? " at " + h.getHearingTime() : "")
                        + (h.getCourtName() != null ? " - " + h.getCourtName() : "") + ".", "HEARING", "hearings");
        return HearingView.from(h);
    }

    public HearingView update(Long id, HearingRequest req) {
        Hearing h = find(id);
        var oldDate = h.getHearingDate();
        var oldStatus = h.getStatus();
        var oldNext = h.getNextHearingDate();
        apply(h, req);
        if (!h.getHearingDate().equals(oldDate) || h.getStatus() != oldStatus
                || !Objects.equals(oldNext, h.getNextHearingDate())) {
            LegalCase c = h.getLegalCase();
            notifications.notify(c.getClient(), "Hearing updated: " + c.getCaseNumber(),
                    "Hearing on " + h.getHearingDate() + " is now " + h.getStatus()
                            + (h.getNextHearingDate() != null ? ". Next date: " + h.getNextHearingDate() : "") + ".",
                    "HEARING", "hearings");
        }
        return HearingView.from(h);
    }

    public void delete(Long id) {
        repo.delete(find(id));
    }

    private Hearing find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Hearing"));
    }

    private void apply(Hearing h, HearingRequest r) {
        LegalCase c = cases.findById(r.caseId()).orElseThrow(() -> ApiException.notFound("Case"));
        h.setLegalCase(c);
        h.setHearingDate(r.hearingDate());
        h.setHearingTime(r.hearingTime());
        h.setCourtName(r.courtName() == null || r.courtName().isBlank() ? c.getCourtName() : r.courtName());
        h.setCourtRoom(r.courtRoom());
        h.setJudgeName(r.judgeName());
        h.setPurpose(r.purpose());
        h.setNotes(r.notes());
        if (r.status() != null) h.setStatus(r.status());
        h.setNextHearingDate(r.nextHearingDate());
    }
}
