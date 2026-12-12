package com.advocatepro.dto;

import com.advocatepro.entity.Role;
import com.advocatepro.entity.User;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class UserDtos {
    private UserDtos() {}

    public record UserView(Long id, String fullName, String email, String phone, String address, String city,
                           Role role, boolean active, String preferredLanguage, LocalDateTime createdAt) {
        public static UserView from(User u) {
            return new UserView(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getAddress(), u.getCity(),
                    u.getRole(), u.isActive(), u.getPreferredLanguage(), u.getCreatedAt());
        }
    }

    /** Admin create/update of a user. Password is required on create, optional on update. */
    public record UserRequest(
            @NotBlank(message = "Full name is required") @Size(max = 120) String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
            @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 255) String address,
            @Size(max = 80) String city,
            Role role,
            Boolean active,
            @Size(max = 72) String password) {}
}
