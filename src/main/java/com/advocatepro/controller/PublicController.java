package com.advocatepro.controller;

import com.advocatepro.dto.AdvocateDtos.AdvocateView;
import com.advocatepro.dto.AppointmentDtos.AppointmentRequest;
import com.advocatepro.dto.BlogDtos.BlogView;
import com.advocatepro.dto.ContactDtos.ContactRequest;
import com.advocatepro.dto.InquiryDtos.InquiryRequest;
import com.advocatepro.security.UserPrincipal;
import com.advocatepro.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/** Endpoints used by the public website. No login required. */
@RestController
@RequestMapping("/api/public")
public class PublicController {
    private final SettingService settings;
    private final AdvocateService advocates;
    private final BlogService blog;
    private final AppointmentService appointments;
    private final InquiryService inquiries;
    private final ContactService contact;

    public PublicController(SettingService settings, AdvocateService advocates, BlogService blog,
                            AppointmentService appointments, InquiryService inquiries, ContactService contact) {
        this.settings = settings;
        this.advocates = advocates;
        this.blog = blog;
        this.appointments = appointments;
        this.inquiries = inquiries;
        this.contact = contact;
    }

    @GetMapping("/settings")
    public Map<String, String> settings() {
        return settings.publicSettings();
    }

    @GetMapping("/advocates")
    public List<AdvocateView> advocates() {
        return advocates.publicList();
    }

    @GetMapping("/advocates/{id}")
    public AdvocateView advocate(@PathVariable Long id) {
        return advocates.publicGet(id);
    }

    @GetMapping("/blog")
    public List<BlogView> blog(@RequestParam(required = false) String q, @RequestParam(required = false) String category) {
        return blog.publicList(q, category);
    }

    @GetMapping("/blog/{slug}")
    public BlogView article(@PathVariable String slug) {
        return blog.publicGet(slug);
    }

    @PostMapping("/appointments")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> book(@Valid @RequestBody AppointmentRequest req, @AuthenticationPrincipal UserPrincipal principal) {
        // status/adminNotes from the public form are ignored by the service
        var a = appointments.book(req, principal);
        return Map.of("id", a.id(), "message", "Appointment request received");
    }

    @PostMapping("/inquiries")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> inquiry(@Valid @RequestBody InquiryRequest req) {
        var i = inquiries.submit(req);
        return Map.of("id", i.id(), "message", "Inquiry received");
    }

    @PostMapping("/contact")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> contact(@Valid @RequestBody ContactRequest req) {
        var m = contact.submit(req);
        return Map.of("id", m.id(), "message", "Message received");
    }
}
