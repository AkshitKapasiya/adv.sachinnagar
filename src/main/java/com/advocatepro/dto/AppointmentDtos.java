package com.advocatepro.dto;

import com.advocatepro.entity.Appointment;
import com.advocatepro.entity.Enums;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public final class AppointmentDtos {
    private AppointmentDtos() {}

    public record AppointmentView(Long id, String fullName, String email, String phone, String practiceArea,
                                  LocalDate preferredDate, LocalTime preferredTime, String mode, String message,
                                  Enums.AppointmentStatus status, String adminNotes, Long clientId,
                                  Long advocateId, String advocateName, LocalDateTime createdAt) {
        public static AppointmentView from(Appointment a) {
            return new AppointmentView(a.getId(), a.getFullName(), a.getEmail(), a.getPhone(), a.getPracticeArea(),
                    a.getPreferredDate(), a.getPreferredTime(), a.getMode(), a.getMessage(), a.getStatus(),
                    a.getAdminNotes(), a.getClient() != null ? a.getClient().getId() : null,
                    a.getAdvocate() != null ? a.getAdvocate().getId() : null,
                    a.getAdvocate() != null ? a.getAdvocate().getNameEn() : null, a.getCreatedAt());
        }

        /** Client-facing view without internal notes. */
        public AppointmentView forClient() {
            return new AppointmentView(id, fullName, email, phone, practiceArea, preferredDate, preferredTime, mode,
                    message, status, null, clientId, advocateId, advocateName, createdAt);
        }
    }

    public record AppointmentRequest(
            @NotBlank(message = "Name is required") @Size(max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @NotBlank(message = "Phone is required") @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 60) String practiceArea,
            @NotNull(message = "Preferred date is required") LocalDate preferredDate,
            LocalTime preferredTime,
            @Pattern(regexp = "^(IN_PERSON|VIDEO|PHONE)?$", message = "Invalid consultation mode") String mode,
            @Size(max = 2000) String message,
            Long advocateId,
            Enums.AppointmentStatus status,
            String adminNotes) {}
}
