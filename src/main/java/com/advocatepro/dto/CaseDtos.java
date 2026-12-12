package com.advocatepro.dto;

import com.advocatepro.entity.Enums;
import com.advocatepro.entity.LegalCase;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class CaseDtos {
    private CaseDtos() {}

    public record CaseView(Long id, String caseNumber, String title, String caseType, String courtName,
                           String opposingParty, String description, Enums.CaseStatus status, LocalDate filingDate,
                           BigDecimal feeAmount, Long clientId, String clientName, Long advocateId,
                           String advocateName, LocalDateTime createdAt, LocalDateTime updatedAt) {
        public static CaseView from(LegalCase c) {
            return new CaseView(c.getId(), c.getCaseNumber(), c.getTitle(), c.getCaseType(), c.getCourtName(),
                    c.getOpposingParty(), c.getDescription(), c.getStatus(), c.getFilingDate(), c.getFeeAmount(),
                    c.getClient().getId(), c.getClient().getFullName(),
                    c.getAdvocate() != null ? c.getAdvocate().getId() : null,
                    c.getAdvocate() != null ? c.getAdvocate().getNameEn() : null,
                    c.getCreatedAt(), c.getUpdatedAt());
        }
    }

    public record CaseRequest(
            @Size(max = 40) String caseNumber,
            @NotBlank(message = "Title is required") @Size(max = 200) String title,
            @Size(max = 60) String caseType,
            @Size(max = 160) String courtName,
            @Size(max = 160) String opposingParty,
            String description,
            Enums.CaseStatus status,
            LocalDate filingDate,
            @DecimalMin(value = "0", message = "Fee cannot be negative") BigDecimal feeAmount,
            @NotNull(message = "Client is required") Long clientId,
            Long advocateId) {}
}
