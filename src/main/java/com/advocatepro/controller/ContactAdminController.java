package com.advocatepro.controller;

import com.advocatepro.dto.ContactDtos.*;
import com.advocatepro.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/messages")
@PreAuthorize(Roles.STAFF_ANY)
public class ContactAdminController {
    private final ContactService service;

    public ContactAdminController(ContactService service) { this.service = service; }

    @GetMapping
    public List<ContactView> list() { return service.list(); }

    @PutMapping("/{id}")
    public ContactView update(@PathVariable Long id, @Valid @RequestBody ContactUpdateRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
