package com.advocatepro.controller;

import com.advocatepro.dto.UserDtos.*;
import com.advocatepro.entity.Role;
import com.advocatepro.security.CurrentUser;
import com.advocatepro.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Client management (all back-office roles) and staff management (super admin only). */
@RestController
@RequestMapping("/api/admin")
public class UserAdminController {
    private final UserService users;

    public UserAdminController(UserService users) { this.users = users; }

    // ---- clients ----
    @GetMapping("/clients")
    @PreAuthorize(Roles.STAFF_ANY)
    public List<UserView> clients() { return users.clients(); }

    @PostMapping("/clients")
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.CREATED)
    public UserView createClient(@Valid @RequestBody UserRequest req) { return users.create(req, Role.CLIENT); }

    @PutMapping("/clients/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    public UserView updateClient(@PathVariable Long id, @Valid @RequestBody UserRequest req) {
        return users.update(id, req, Role.CLIENT, CurrentUser.id());
    }

    @DeleteMapping("/clients/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteClient(@PathVariable Long id) { users.delete(id, CurrentUser.id(), false); }

    // ---- staff / advocates / admins (login accounts) ----
    @GetMapping("/staff")
    @PreAuthorize(Roles.STAFF_ANY)
    public List<UserView> staff() { return users.staff(); }

    @PostMapping("/staff")
    @PreAuthorize(Roles.SUPER_ADMIN)
    @ResponseStatus(HttpStatus.CREATED)
    public UserView createStaff(@Valid @RequestBody UserRequest req) { return users.create(req, null); }

    @PutMapping("/staff/{id}")
    @PreAuthorize(Roles.SUPER_ADMIN)
    public UserView updateStaff(@PathVariable Long id, @Valid @RequestBody UserRequest req) {
        return users.update(id, req, null, CurrentUser.id());
    }

    @DeleteMapping("/staff/{id}")
    @PreAuthorize(Roles.SUPER_ADMIN)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStaff(@PathVariable Long id) { users.delete(id, CurrentUser.id(), true); }
}
