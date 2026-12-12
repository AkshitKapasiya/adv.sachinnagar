package com.advocatepro.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "documents")
public class Document extends BaseEntity {
    @Column(nullable = false, length = 200)
    private String title;
    @Column(nullable = false, length = 255)
    private String originalFilename;
    /** Random file name on disk; never exposed publicly. */
    @Column(nullable = false, unique = true, length = 120)
    private String storedFilename;
    @Column(length = 120)
    private String contentType;
    private long sizeBytes;
    @Column(length = 60)
    private String category;
    private boolean visibleToClient = true;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "case_id")
    private LegalCase legalCase;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private User client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by")
    private User uploadedBy;

    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public String getOriginalFilename() { return originalFilename; }
    public void setOriginalFilename(String v) { this.originalFilename = v; }
    public String getStoredFilename() { return storedFilename; }
    public void setStoredFilename(String v) { this.storedFilename = v; }
    public String getContentType() { return contentType; }
    public void setContentType(String v) { this.contentType = v; }
    public long getSizeBytes() { return sizeBytes; }
    public void setSizeBytes(long v) { this.sizeBytes = v; }
    public String getCategory() { return category; }
    public void setCategory(String v) { this.category = v; }
    public boolean isVisibleToClient() { return visibleToClient; }
    public void setVisibleToClient(boolean v) { this.visibleToClient = v; }
    public LegalCase getLegalCase() { return legalCase; }
    public void setLegalCase(LegalCase v) { this.legalCase = v; }
    public User getClient() { return client; }
    public void setClient(User v) { this.client = v; }
    public User getUploadedBy() { return uploadedBy; }
    public void setUploadedBy(User v) { this.uploadedBy = v; }
}
