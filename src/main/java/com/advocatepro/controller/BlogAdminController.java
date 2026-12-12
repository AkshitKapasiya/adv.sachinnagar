package com.advocatepro.controller;

import com.advocatepro.dto.BlogDtos.*;
import com.advocatepro.service.BlogService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/blog")
public class BlogAdminController {
    private final BlogService service;

    public BlogAdminController(BlogService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<BlogView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.CREATED)
    public BlogView create(@Valid @RequestBody BlogRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    public BlogView update(@PathVariable Long id, @Valid @RequestBody BlogRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
