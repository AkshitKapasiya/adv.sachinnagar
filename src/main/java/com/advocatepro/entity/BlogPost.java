package com.advocatepro.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "blog_posts")
public class BlogPost extends BaseEntity {
    @Column(nullable = false, unique = true, length = 160)
    private String slug;
    @Column(nullable = false, length = 220)
    private String titleEn;
    @Column(length = 220)
    private String titleHi;
    @Column(length = 500)
    private String excerptEn;
    @Column(length = 500)
    private String excerptHi;
    @Lob
    @Column(columnDefinition = "MEDIUMTEXT")
    private String contentEn;
    @Lob
    @Column(columnDefinition = "MEDIUMTEXT")
    private String contentHi;
    @Column(length = 60)
    private String category;
    @Column(length = 255)
    private String imageUrl;
    @Column(length = 120)
    private String author;
    private boolean published = true;
    private LocalDate publishedDate;

    public String getSlug() { return slug; }
    public void setSlug(String v) { this.slug = v; }
    public String getTitleEn() { return titleEn; }
    public void setTitleEn(String v) { this.titleEn = v; }
    public String getTitleHi() { return titleHi; }
    public void setTitleHi(String v) { this.titleHi = v; }
    public String getExcerptEn() { return excerptEn; }
    public void setExcerptEn(String v) { this.excerptEn = v; }
    public String getExcerptHi() { return excerptHi; }
    public void setExcerptHi(String v) { this.excerptHi = v; }
    public String getContentEn() { return contentEn; }
    public void setContentEn(String v) { this.contentEn = v; }
    public String getContentHi() { return contentHi; }
    public void setContentHi(String v) { this.contentHi = v; }
    public String getCategory() { return category; }
    public void setCategory(String v) { this.category = v; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String v) { this.imageUrl = v; }
    public String getAuthor() { return author; }
    public void setAuthor(String v) { this.author = v; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean v) { this.published = v; }
    public LocalDate getPublishedDate() { return publishedDate; }
    public void setPublishedDate(LocalDate v) { this.publishedDate = v; }
}
