package com.advocatepro.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notifications", indexes = @Index(name = "idx_notif_user", columnList = "user_id,is_read"))
public class Notification extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(nullable = false, length = 200)
    private String title;
    @Column(length = 1000)
    private String message;
    @Column(length = 30)
    private String type = "INFO";
    @Column(length = 255)
    private String link;
    @Column(name = "is_read", nullable = false)
    private boolean read;

    public User getUser() { return user; }
    public void setUser(User v) { this.user = v; }
    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public String getMessage() { return message; }
    public void setMessage(String v) { this.message = v; }
    public String getType() { return type; }
    public void setType(String v) { this.type = v; }
    public String getLink() { return link; }
    public void setLink(String v) { this.link = v; }
    public boolean isRead() { return read; }
    public void setRead(boolean v) { this.read = v; }
}
