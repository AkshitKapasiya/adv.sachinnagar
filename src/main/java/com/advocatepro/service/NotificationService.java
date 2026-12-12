package com.advocatepro.service;

import com.advocatepro.dto.NotificationDtos.*;
import com.advocatepro.entity.Notification;
import com.advocatepro.entity.Role;
import com.advocatepro.entity.User;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.NotificationRepository;
import com.advocatepro.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@Transactional
public class NotificationService {
    private static final List<Role> STAFF_ROLES = List.of(Role.SUPER_ADMIN, Role.ADVOCATE, Role.STAFF);
    private final NotificationRepository repo;
    private final UserRepository users;

    public NotificationService(NotificationRepository repo, UserRepository users) {
        this.repo = repo;
        this.users = users;
    }

    public void notify(User user, String title, String message, String type, String link) {
        if (user == null) return;
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(trim(title, 200));
        n.setMessage(trim(message, 1000));
        n.setType(type == null ? "INFO" : type);
        n.setLink(link);
        repo.save(n);
    }

    /** Notify every active admin/advocate/staff member. */
    public void notifyStaff(String title, String message, String type, String link) {
        users.findByRoleInAndActiveTrue(STAFF_ROLES).forEach(u -> notify(u, title, message, type, link));
    }

    @Transactional(readOnly = true)
    public List<NotificationView> mine(Long userId) {
        return repo.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream().map(NotificationView::from).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Long> unreadCount(Long userId) {
        return Map.of("unread", repo.countByUserIdAndReadFalse(userId));
    }

    public void markRead(Long id, Long userId) {
        Notification n = repo.findById(id).orElseThrow(() -> ApiException.notFound("Notification"));
        if (!n.getUser().getId().equals(userId)) throw ApiException.notFound("Notification");
        n.setRead(true);
    }

    public void markAllRead(Long userId) {
        repo.findByUserIdAndReadFalse(userId).forEach(n -> n.setRead(true));
    }

    @Transactional(readOnly = true)
    public List<NotificationView> recentAll() {
        return repo.findTop200ByOrderByCreatedAtDesc().stream().map(NotificationView::from).toList();
    }

    public int send(NotificationRequest req) {
        if (req.userId() != null) {
            User u = users.findById(req.userId()).orElseThrow(() -> ApiException.notFound("User"));
            notify(u, req.title(), req.message(), req.type(), null);
            return 1;
        }
        if (req.role() != null) {
            List<User> targets = users.findByRoleInAndActiveTrue(List.of(req.role()));
            targets.forEach(u -> notify(u, req.title(), req.message(), req.type(), null));
            return targets.size();
        }
        throw ApiException.badRequest("Choose a recipient user or role");
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw ApiException.notFound("Notification");
        repo.deleteById(id);
    }

    private static String trim(String s, int max) {
        if (s == null) return null;
        return s.length() > max ? s.substring(0, max) : s;
    }
}
