package com.advocatepro.dto;

import com.advocatepro.entity.Enums;
import com.advocatepro.entity.Hearing;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalTime;

public final class HearingDtos {
    private HearingDtos() {}

    public record HearingView(Long id, Long caseId, String caseNumber, String caseTitle, Long clientId,
                              String clientName, LocalDate hearingDate, LocalTime hearingTime, String courtName,
                              String courtRoom, String judgeName, String purpose, String notes,
                              Enums.HearingStatus status, LocalDate nextHearingDate) {
        public static HearingView from(Hearing h) {
            var c = h.getLegalCase();
            return new HearingView(h.getId(), c.getId(), c.getCaseNumber(), c.getTitle(), c.getClient().getId(),
                    c.getClient().getFullName(), h.getHearingDate(), h.getHearingTime(), h.getCourtName(),
                    h.getCourtRoom(), h.getJudgeName(), h.getPurpose(), h.getNotes(), h.getStatus(),
                    h.getNextHearingDate());
        }
    }

    public record HearingRequest(
            @NotNull(message = "Case is required") Long caseId,
            @NotNull(message = "Hearing date is required") LocalDate hearingDate,
            LocalTime hearingTime,
            @Size(max = 160) String courtName,
            @Size(max = 40) String courtRoom,
            @Size(max = 120) String judgeName,
            @Size(max = 200) String purpose,
            String notes,
            Enums.HearingStatus status,
            LocalDate nextHearingDate) {}
}
