package com.advocatepro.dto;

import com.advocatepro.entity.CaseInquiry;
import com.advocatepro.entity.Enums;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class InquiryDtos {
    private InquiryDtos() {}

    public record InquiryView(Long id, String fullName, String email, String phone, String city, String caseType,
                              String urgency, String opposingParty, String details, Enums.InquiryStatus status,
                              String adminNotes, LocalDateTime createdAt) {
        public static InquiryView from(CaseInquiry i) {
            return new InquiryView(i.getId(), i.getFullName(), i.getEmail(), i.getPhone(), i.getCity(),
                    i.getCaseType(), i.getUrgency(), i.getOpposingParty(), i.getDetails(), i.getStatus(),
                    i.getAdminNotes(), i.getCreatedAt());
        }
    }

    public record InquiryRequest(
            @NotBlank(message = "Name is required") @Size(max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Phone is required") @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 80) String city,
            @NotBlank(message = "Case type is required") @Size(max = 60) String caseType,
            @Size(max = 30) String urgency,
            @Size(max = 160) String opposingParty,
            @NotBlank(message = "Please describe your matter") @Size(min = 20, max = 5000, message = "Please describe your matter in 20-5000 characters") String details,
            Enums.InquiryStatus status,
            String adminNotes) {}
}
