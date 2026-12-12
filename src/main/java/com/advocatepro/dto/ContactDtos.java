package com.advocatepro.dto;

import com.advocatepro.entity.ContactMessage;
import com.advocatepro.entity.Enums;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class ContactDtos {
    private ContactDtos() {}

    public record ContactView(Long id, String fullName, String email, String phone, String subject, String message,
                              String source, Enums.MessageStatus status, String reply, Long clientId,
                              LocalDateTime createdAt) {
        public static ContactView from(ContactMessage m) {
            return new ContactView(m.getId(), m.getFullName(), m.getEmail(), m.getPhone(), m.getSubject(),
                    m.getMessage(), m.getSource(), m.getStatus(), m.getReply(),
                    m.getClient() != null ? m.getClient().getId() : null, m.getCreatedAt());
        }
    }

    public record ContactRequest(
            @NotBlank(message = "Name is required") @Size(max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number") String phone,
            @NotBlank(message = "Subject is required") @Size(max = 200) String subject,
            @NotBlank(message = "Message is required") @Size(min = 10, max = 5000, message = "Message must be 10-5000 characters") String message) {}

    /** Message sent by a logged-in client from the portal. */
    public record PortalMessageRequest(
            @NotBlank(message = "Subject is required") @Size(max = 200) String subject,
            @NotBlank(message = "Message is required") @Size(min = 10, max = 5000, message = "Message must be 10-5000 characters") String message) {}

    public record ContactUpdateRequest(Enums.MessageStatus status, @Size(max = 5000) String reply) {}
}
