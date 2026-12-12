package com.advocatepro.controller;

import com.advocatepro.dto.NotificationDtos.*;
import com.advocatepro.security.CurrentUser;
import com.advocatepro.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) { this.service = service; }

    // ---- own notifications (any logged-in user) ----
    @GetMapping("/api/notifications")
    public List<NotificationView> mine() { return service.mine(CurrentUser.id()); }

    @GetMapping("/api/notifications/unread-count")
    public Map<String, Long> unread() { return service.unreadCount(CurrentUser.id()); }

    @PutMapping("/api/notifications/{id}/read")
    public Map<String, String> read(@PathVariable Long id) {
        service.markRead(id, CurrentUser.id());
        return Map.of("message", "ok");
    }

    @PutMapping("/api/notifications/read-all")
    public Map<String, String> readAll() {
        service.markAllRead(CurrentUser.id());
        return Map.of("message", "ok");
    }

    // ---- admin: send & manage ----
    @GetMapping("/api/admin/notifications")
    @PreAuthorize(Roles.STAFF_ANY)
    public List<NotificationView> all() { return service.recentAll(); }

    @PostMapping("/api/admin/notifications")
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> send(@Valid @RequestBody NotificationRequest req) {
        int n = service.send(req);
        return Map.of("sent", n, "message", "Notification sent to " + n + " user(s)");
    }

    @DeleteMapping("/api/admin/notifications/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
