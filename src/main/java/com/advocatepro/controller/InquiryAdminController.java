package com.advocatepro.controller;

import com.advocatepro.dto.InquiryDtos.*;
import com.advocatepro.service.InquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/inquiries")
public class InquiryAdminController {
    private final InquiryService service;

    public InquiryAdminController(InquiryService service) { this.service = service; }

    @GetMapping
    @PreAuthorize(Roles.STAFF_ANY)
    public List<InquiryView> list() { return service.list(); }


    @PutMapping("/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    public InquiryView update(@PathVariable Long id, @Valid @RequestBody InquiryRequest req) { return service.update(id, req); }

    @DeleteMapping("/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
