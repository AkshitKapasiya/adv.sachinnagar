package com.advocatepro.controller;

import com.advocatepro.dto.AuthDtos.*;
import com.advocatepro.dto.UserDtos.UserView;
import com.advocatepro.security.CurrentUser;
import com.advocatepro.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;

    public AuthController(AuthService auth) { this.auth = auth; }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req);
    }

    /** Public self-registration always creates a CLIENT account. */
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req);
    }

    @GetMapping("/me")
    public UserView me() {
        return auth.me(CurrentUser.id());
    }

    @PutMapping("/profile")
    public UserView updateProfile(@Valid @RequestBody ProfileUpdateRequest req) {
        return auth.updateProfile(CurrentUser.id(), req);
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        auth.changePassword(CurrentUser.id(), req);
        return Map.of("message", "Password updated");
    }
}
