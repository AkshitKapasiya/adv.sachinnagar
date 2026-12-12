package com.advocatepro.service;

import com.advocatepro.dto.ContactDtos.*;
import com.advocatepro.entity.ContactMessage;
import com.advocatepro.entity.Enums;
import com.advocatepro.entity.User;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.ContactMessageRepository;
import com.advocatepro.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ContactService {
    private final ContactMessageRepository repo;
    private final UserRepository users;
    private final NotificationService notifications;

    public ContactService(ContactMessageRepository repo, UserRepository users, NotificationService notifications) {
        this.repo = repo;
        this.users = users;
        this.notifications = notifications;
    }

    public ContactView submit(ContactRequest r) {
        ContactMessage m = new ContactMessage();
        m.setFullName(r.fullName().trim());
        m.setEmail(r.email().trim().toLowerCase());
        m.setPhone(r.phone());
        m.setSubject(r.subject().trim());
        m.setMessage(r.message().trim());
        m.setSource("WEBSITE");
        repo.save(m);
        notifications.notifyStaff("New contact message", m.getFullName() + ": " + m.getSubject(), "MESSAGE", "messages");
        return ContactView.from(m);
    }

    public ContactView fromClient(Long clientId, PortalMessageRequest r) {
        User u = users.findById(clientId).orElseThrow(() -> ApiException.notFound("User"));
        ContactMessage m = new ContactMessage();
        m.setFullName(u.getFullName());
        m.setEmail(u.getEmail());
        m.setPhone(u.getPhone());
        m.setSubject(r.subject().trim());
        m.setMessage(r.message().trim());
        m.setSource("CLIENT_PORTAL");
        m.setClient(u);
        repo.save(m);
        notifications.notifyStaff("Message from client", u.getFullName() + ": " + m.getSubject(), "MESSAGE", "messages");
        return ContactView.from(m);
    }

    @Transactional(readOnly = true)
    public List<ContactView> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(ContactView::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ContactView> forClient(Long clientId) {
        return repo.findByClientIdOrderByCreatedAtDesc(clientId).stream().map(ContactView::from).toList();
    }

    public ContactView update(Long id, ContactUpdateRequest r) {
        ContactMessage m = repo.findById(id).orElseThrow(() -> ApiException.notFound("Message"));
        boolean newReply = r.reply() != null && !r.reply().isBlank() && !r.reply().equals(m.getReply());
        if (r.reply() != null) m.setReply(r.reply());
        if (r.status() != null) m.setStatus(r.status());
        if (newReply) {
            if (r.status() == null || r.status() == Enums.MessageStatus.NEW) m.setStatus(Enums.MessageStatus.REPLIED);
            if (m.getClient() != null) {
                notifications.notify(m.getClient(), "Reply from your advocate", "Re: " + m.getSubject(), "MESSAGE", "messages");
            }
        }
        return ContactView.from(m);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw ApiException.notFound("Message");
        repo.deleteById(id);
    }
}
