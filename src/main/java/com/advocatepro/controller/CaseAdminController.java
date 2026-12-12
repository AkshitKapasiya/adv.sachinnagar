package com.advocatepro.controller;

import com.advocatepro.dto.CaseDtos.*;
import com.advocatepro.service.CaseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/cases")
public class CaseAdminController {
    private final CaseService service;

    public CaseAdminController(CaseService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<CaseView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.CREATED)
    public CaseView create(@Valid @RequestBody CaseRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    public CaseView update(@PathVariable Long id, @Valid @RequestBody CaseRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
