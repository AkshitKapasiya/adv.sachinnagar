package com.advocatepro.controller;

import com.advocatepro.dto.HearingDtos.*;
import com.advocatepro.service.HearingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/hearings")
public class HearingAdminController {
    private final HearingService service;

    public HearingAdminController(HearingService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<HearingView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.CREATED)
    public HearingView create(@Valid @RequestBody HearingRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    public HearingView update(@PathVariable Long id, @Valid @RequestBody HearingRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
