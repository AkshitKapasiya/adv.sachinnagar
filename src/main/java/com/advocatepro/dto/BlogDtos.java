package com.advocatepro.dto;

import com.advocatepro.entity.BlogPost;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public final class BlogDtos {
    private BlogDtos() {}

    public record BlogView(Long id, String slug, String titleEn, String titleHi, String excerptEn, String excerptHi,
                           String contentEn, String contentHi, String category, String imageUrl, String author,
                           boolean published, LocalDate publishedDate) {
        public static BlogView from(BlogPost b, boolean withContent) {
            return new BlogView(b.getId(), b.getSlug(), b.getTitleEn(), b.getTitleHi(), b.getExcerptEn(),
                    b.getExcerptHi(), withContent ? b.getContentEn() : null, withContent ? b.getContentHi() : null,
                    b.getCategory(), b.getImageUrl(), b.getAuthor(), b.isPublished(), b.getPublishedDate());
        }
    }

    public record BlogRequest(
            @Size(max = 160) @Pattern(regexp = "^$|^[a-z0-9]+(-[a-z0-9]+)*$", message = "Slug may contain lowercase letters, numbers and hyphens") String slug,
            @NotBlank(message = "Title (English) is required") @Size(max = 220) String titleEn,
            @Size(max = 220) String titleHi,
            @Size(max = 500) String excerptEn,
            @Size(max = 500) String excerptHi,
            @NotBlank(message = "Content (English) is required") String contentEn,
            String contentHi,
            @Size(max = 60) String category,
            @Size(max = 255) String imageUrl,
            @Size(max = 120) String author,
            Boolean published,
            LocalDate publishedDate) {}
}
