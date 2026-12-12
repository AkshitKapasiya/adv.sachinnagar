package com.advocatepro.service;

import com.advocatepro.dto.UserDtos.*;
import com.advocatepro.entity.Role;
import com.advocatepro.entity.User;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class UserService {
    public static final List<Role> STAFF_ROLES = List.of(Role.SUPER_ADMIN, Role.ADVOCATE, Role.STAFF);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final LegalCaseRepository cases;
    private final PaymentRepository payments;
    private final NotificationRepository notifications;
    private final AdvocateRepository advocates;

    public UserService(UserRepository users, PasswordEncoder encoder, LegalCaseRepository cases,
                       PaymentRepository payments, NotificationRepository notifications, AdvocateRepository advocates) {
        this.users = users;
        this.encoder = encoder;
        this.cases = cases;
        this.payments = payments;
        this.notifications = notifications;
        this.advocates = advocates;
    }

    @Transactional(readOnly = true)
    public List<UserView> clients() {
        return users.findByRoleOrderByCreatedAtDesc(Role.CLIENT).stream().map(UserView::from).toList();
    }

    @Transactional(readOnly = true)
    public List<UserView> staff() {
        return users.findByRoleInOrderByCreatedAtDesc(STAFF_ROLES).stream().map(UserView::from).toList();
    }

    /** Create a user. forcedRole = CLIENT for client management, null for staff management (role from request). */
    public UserView create(UserRequest req, Role forcedRole) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) throw ApiException.conflict("Email already in use");
        if (req.password() == null || req.password().length() < 8) {
            throw ApiException.badRequest("Password must be at least 8 characters");
        }
        User u = new User();
        apply(u, req, forcedRole);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(req.password()));
        return UserView.from(users.save(u));
    }

    public UserView update(Long id, UserRequest req, Role forcedRole, Long currentUserId) {
        User u = find(id);
        checkKind(u, forcedRole == null);
        String email = req.email().trim().toLowerCase();
        if (!u.getEmail().equalsIgnoreCase(email) && users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("Email already in use");
        }
        if (id.equals(currentUserId) && (Boolean.FALSE.equals(req.active())
                || (forcedRole == null && req.role() != null && req.role() != u.getRole()))) {
            throw ApiException.badRequest("You cannot deactivate your own account or change your own role");
        }
        apply(u, req, forcedRole);
        u.setEmail(email);
        if (req.password() != null && !req.password().isBlank()) {
            if (req.password().length() < 8) throw ApiException.badRequest("Password must be at least 8 characters");
            u.setPasswordHash(encoder.encode(req.password()));
        }
        return UserView.from(u);
    }

    public void delete(Long id, Long currentUserId, boolean staffEndpoint) {
        if (id.equals(currentUserId)) throw ApiException.badRequest("You cannot delete your own account");
        User u = find(id);
        checkKind(u, staffEndpoint);
        if (!cases.findByClientIdOrderByCreatedAtDesc(id).isEmpty() || !payments.findByClientIdOrderByCreatedAtDesc(id).isEmpty()) {
            throw ApiException.conflict("This client has cases or payments. Deactivate the account instead, or remove those records first.");
        }
        advocates.findByUserId(id).ifPresent(a -> a.setUser(null));
        notifications.deleteByUserId(id);
        users.delete(u);
    }

    private void checkKind(User u, boolean staffEndpoint) {
        boolean isStaff = STAFF_ROLES.contains(u.getRole());
        if (staffEndpoint != isStaff) throw ApiException.notFound(staffEndpoint ? "Staff member" : "Client");
    }

    private void apply(User u, UserRequest req, Role forcedRole) {
        u.setFullName(req.fullName().trim());
        u.setPhone(req.phone());
        u.setAddress(req.address());
        u.setCity(req.city());
        Role role = forcedRole != null ? forcedRole : req.role();
        if (role == null) throw ApiException.badRequest("Role is required");
        if (forcedRole == null && role == Role.CLIENT) throw ApiException.badRequest("Use client management for clients");
        u.setRole(role);
        if (req.active() != null) u.setActive(req.active());
    }

    public User find(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }
}
