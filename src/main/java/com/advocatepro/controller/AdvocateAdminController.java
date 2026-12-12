package com.advocatepro.controller;

import com.advocatepro.dto.AdvocateDtos.*;
import com.advocatepro.service.AdvocateService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/advocates")
public class AdvocateAdminController {
    private final AdvocateService service;

    public AdvocateAdminController(AdvocateService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<AdvocateView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.SUPER_ADMIN)
    @ResponseStatus(HttpStatus.CREATED)
    public AdvocateView create(@Valid @RequestBody AdvocateRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.SUPER_ADMIN)
    public AdvocateView update(@PathVariable Long id, @Valid @RequestBody AdvocateRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.SUPER_ADMIN)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
