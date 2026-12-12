package com.advocatepro.service;

import com.advocatepro.dto.BlogDtos.*;
import com.advocatepro.entity.BlogPost;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.BlogPostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class BlogService {
    private final BlogPostRepository repo;

    public BlogService(BlogPostRepository repo) { this.repo = repo; }

    @Transactional(readOnly = true)
    public List<BlogView> publicList(String q, String category) {
        String query = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        return repo.findByPublishedTrueOrderByPublishedDateDescIdDesc().stream()
                .filter(b -> category == null || category.isBlank() || category.equalsIgnoreCase(b.getCategory()))
                .filter(b -> query.isEmpty() || contains(b.getTitleEn(), query) || contains(b.getTitleHi(), query)
                        || contains(b.getExcerptEn(), query) || contains(b.getExcerptHi(), query)
                        || contains(b.getContentEn(), query) || contains(b.getContentHi(), query))
                .map(b -> BlogView.from(b, false)).toList();
    }

    @Transactional(readOnly = true)
    public BlogView publicGet(String slug) {
        BlogPost b = repo.findBySlug(slug).filter(BlogPost::isPublished).orElseThrow(() -> ApiException.notFound("Article"));
        return BlogView.from(b, true);
    }

    @Transactional(readOnly = true)
    public List<BlogView> list() {
        return repo.findAllByOrderByPublishedDateDescIdDesc().stream().map(b -> BlogView.from(b, true)).toList();
    }

    public BlogView create(BlogRequest r) {
        BlogPost b = new BlogPost();
        String slug = r.slug() == null || r.slug().isBlank() ? slugify(r.titleEn()) : r.slug();
        String base = slug;
        int i = 2;
        while (repo.existsBySlug(slug)) slug = base + "-" + i++;
        b.setSlug(slug);
        apply(b, r);
        return BlogView.from(repo.save(b), true);
    }

    public BlogView update(Long id, BlogRequest r) {
        BlogPost b = repo.findById(id).orElseThrow(() -> ApiException.notFound("Article"));
        if (r.slug() != null && !r.slug().isBlank() && !r.slug().equals(b.getSlug())) {
            if (repo.existsBySlug(r.slug())) throw ApiException.conflict("Slug already in use");
            b.setSlug(r.slug());
        }
        apply(b, r);
        return BlogView.from(b, true);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw ApiException.notFound("Article");
        repo.deleteById(id);
    }

    private void apply(BlogPost b, BlogRequest r) {
        b.setTitleEn(r.titleEn().trim());
        b.setTitleHi(r.titleHi());
        b.setExcerptEn(r.excerptEn());
        b.setExcerptHi(r.excerptHi());
        b.setContentEn(r.contentEn());
        b.setContentHi(r.contentHi());
        b.setCategory(r.category());
        b.setImageUrl(r.imageUrl());
        b.setAuthor(r.author());
        b.setPublished(r.published() == null || r.published());
        b.setPublishedDate(r.publishedDate() != null ? r.publishedDate()
                : (b.getPublishedDate() != null ? b.getPublishedDate() : LocalDate.now()));
    }

    private static boolean contains(String s, String q) {
        return s != null && s.toLowerCase(Locale.ROOT).contains(q);
    }

    public static String slugify(String s) {
        String n = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (n.isBlank()) n = "article";
        return n.length() > 120 ? n.substring(0, 120) : n;
    }
}
