package com.advocatepro.service;

import com.advocatepro.dto.AuthDtos.*;
import com.advocatepro.dto.UserDtos.UserView;
import com.advocatepro.entity.Role;
import com.advocatepro.entity.User;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.UserRepository;
import com.advocatepro.security.JwtService;
import com.advocatepro.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtService jwt;
    private final NotificationService notifications;

    public AuthService(UserRepository users, PasswordEncoder encoder, AuthenticationManager authManager,
                       JwtService jwt, NotificationService notifications) {
        this.users = users;
        this.encoder = encoder;
        this.authManager = authManager;
        this.jwt = jwt;
        this.notifications = notifications;
    }

    public AuthResponse login(LoginRequest req) {
        var auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.email().trim().toLowerCase(), req.password()));
        UserPrincipal p = (UserPrincipal) auth.getPrincipal();
        User u = users.findById(p.getId()).orElseThrow();
        return new AuthResponse(jwt.generate(p), jwt.getExpirationMs(), UserView.from(u));
    }

    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User u = new User();
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPhone(req.phone().trim());
        u.setCity(req.city());
        u.setRole(Role.CLIENT);
        u.setPasswordHash(encoder.encode(req.password()));
        users.save(u);
        notifications.notify(u, "Welcome to Advocate Pro",
                "Your client account is ready. You can track cases, hearings, documents and payments here.",
                "SUCCESS", null);
        notifications.notifyStaff("New client registered",
                u.getFullName() + " (" + u.getEmail() + ") created a client account.", "INFO", "clients");
        UserPrincipal p = new UserPrincipal(u);
        return new AuthResponse(jwt.generate(p), jwt.getExpirationMs(), UserView.from(u));
    }

    @Transactional(readOnly = true)
    public UserView me(Long id) {
        return UserView.from(users.findById(id).orElseThrow(() -> ApiException.notFound("User")));
    }

    public UserView updateProfile(Long id, ProfileUpdateRequest req) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        u.setFullName(req.fullName().trim());
        u.setPhone(req.phone());
        u.setAddress(req.address());
        u.setCity(req.city());
        if (req.preferredLanguage() != null && !req.preferredLanguage().isBlank()) {
            u.setPreferredLanguage(req.preferredLanguage());
        }
        return UserView.from(u);
    }

    public void changePassword(Long id, ChangePasswordRequest req) {
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
        if (!encoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw ApiException.badRequest("Current password is incorrect");
        }
        u.setPasswordHash(encoder.encode(req.newPassword()));
    }
}
