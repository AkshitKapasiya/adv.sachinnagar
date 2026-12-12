package com.advocatepro.dto;

import com.advocatepro.entity.Notification;
import com.advocatepro.entity.Role;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class NotificationDtos {
    private NotificationDtos() {}

    public record NotificationView(Long id, Long userId, String userName, String title, String message, String type,
                                   String link, boolean read, LocalDateTime createdAt) {
        public static NotificationView from(Notification n) {
            return new NotificationView(n.getId(), n.getUser().getId(), n.getUser().getFullName(), n.getTitle(),
                    n.getMessage(), n.getType(), n.getLink(), n.isRead(), n.getCreatedAt());
        }
    }

    /** Send to a single user (userId) or broadcast to every active user with a role (role). */
    public record NotificationRequest(
            Long userId,
            Role role,
            @NotBlank(message = "Title is required") @Size(max = 200) String title,
            @Size(max = 1000) String message,
            @Size(max = 30) String type) {}
}
