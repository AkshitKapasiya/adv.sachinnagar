package com.advocatepro.dto;

import com.advocatepro.entity.Enums;
import com.advocatepro.entity.Payment;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public final class PaymentDtos {
    private PaymentDtos() {}

    public record PaymentView(Long id, Long clientId, String clientName, Long caseId, String caseNumber,
                              BigDecimal amount, String description, String method, String referenceNo,
                              String invoiceNo, LocalDate dueDate, LocalDate paidDate, Enums.PaymentStatus status,
                              LocalDateTime createdAt) {
        public static PaymentView from(Payment p) {
            return new PaymentView(p.getId(), p.getClient().getId(), p.getClient().getFullName(),
                    p.getLegalCase() != null ? p.getLegalCase().getId() : null,
                    p.getLegalCase() != null ? p.getLegalCase().getCaseNumber() : null,
                    p.getAmount(), p.getDescription(), p.getMethod(), p.getReferenceNo(), p.getInvoiceNo(),
                    p.getDueDate(), p.getPaidDate(), p.getStatus(), p.getCreatedAt());
        }
    }

    public record PaymentRequest(
            @NotNull(message = "Client is required") Long clientId,
            Long caseId,
            @NotNull(message = "Amount is required") @DecimalMin(value = "0.01", message = "Amount must be positive") BigDecimal amount,
            @Size(max = 200) String description,
            @Size(max = 40) String method,
            @Size(max = 80) String referenceNo,
            @Size(max = 40) String invoiceNo,
            LocalDate dueDate,
            LocalDate paidDate,
            Enums.PaymentStatus status) {}
}
