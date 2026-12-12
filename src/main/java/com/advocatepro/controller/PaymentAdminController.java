package com.advocatepro.controller;

import com.advocatepro.dto.PaymentDtos.*;
import com.advocatepro.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/payments")
public class PaymentAdminController {
    private final PaymentService service;

    public PaymentAdminController(PaymentService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<PaymentView> list() { return service.list(); }

    @PostMapping
    @PreAuthorize(Roles.FINANCE)
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentView create(@Valid @RequestBody PaymentRequest req) { return service.create(req); }

    @PutMapping("/{id}")
    @PreAuthorize(Roles.FINANCE)
    public PaymentView update(@PathVariable Long id, @Valid @RequestBody PaymentRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.SUPER_ADMIN)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
