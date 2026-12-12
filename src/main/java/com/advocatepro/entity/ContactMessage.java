package com.advocatepro.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "contact_messages")
public class ContactMessage extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String fullName;
    @Column(nullable = false, length = 160)
    private String email;
    @Column(length = 30)
    private String phone;
    @Column(nullable = false, length = 200)
    private String subject;
    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;
    @Column(length = 20)
    private String source = "WEBSITE";
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.MessageStatus status = Enums.MessageStatus.NEW;
    @Column(columnDefinition = "TEXT")
    private String reply;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private User client;

    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getSubject() { return subject; }
    public void setSubject(String v) { this.subject = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { this.message = v; }
    public String getSource() { return source; }
    public void setSource(String v) { this.source = v; }
    public Enums.MessageStatus getStatus() { return status; }
    public void setStatus(Enums.MessageStatus v) { this.status = v; }
    public String getReply() { return reply; }
    public void setReply(String v) { this.reply = v; }
    public User getClient() { return client; }
    public void setClient(User v) { this.client = v; }
}
