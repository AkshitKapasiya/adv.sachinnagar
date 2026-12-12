package com.advocatepro.controller;

import com.advocatepro.dto.AppointmentDtos.*;
import com.advocatepro.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/appointments")
public class AppointmentAdminController {
    private final AppointmentService service;

    public AppointmentAdminController(AppointmentService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<AppointmentView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.CREATED)
    public AppointmentView create(@Valid @RequestBody AppointmentRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    public AppointmentView update(@PathVariable Long id, @Valid @RequestBody AppointmentRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
