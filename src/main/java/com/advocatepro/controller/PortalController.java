package com.advocatepro.controller;

import com.advocatepro.dto.AppointmentDtos.AppointmentView;
import com.advocatepro.dto.CaseDtos.CaseView;
import com.advocatepro.dto.ContactDtos.*;
import com.advocatepro.dto.DocumentDtos.DocumentView;
import com.advocatepro.dto.HearingDtos.HearingView;
import com.advocatepro.dto.PaymentDtos.PaymentView;
import com.advocatepro.security.CurrentUser;
import com.advocatepro.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

/** Client portal. Every call uses the logged-in client's own id; ids from the client are never trusted for scoping. */
@RestController
@RequestMapping("/api/portal")
@PreAuthorize(Roles.CLIENT)
public class PortalController {
    private final PortalService portal;
    private final DocumentService documents;
    private final AppointmentService appointments;
    private final ContactService contact;

    public PortalController(PortalService portal, DocumentService documents, AppointmentService appointments,
                            ContactService contact) {
        this.portal = portal;
        this.documents = documents;
        this.appointments = appointments;
        this.contact = contact;
    }

    @GetMapping("/summary")
    public Map<String, Object> summary() { return portal.summary(CurrentUser.id()); }

    @GetMapping("/cases")
    public List<CaseView> cases() { return portal.cases(CurrentUser.id()); }

    @GetMapping("/cases/{id}")
    public Map<String, Object> caseDetail(@PathVariable Long id) { return portal.caseDetail(CurrentUser.id(), id); }

    @GetMapping("/hearings")
    public List<HearingView> hearings() { return portal.hearings(CurrentUser.id()); }

    @GetMapping("/documents")
    public List<DocumentView> documents() { return documents.forClient(CurrentUser.id()); }

    @PostMapping(value = "/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentView upload(@RequestParam("file") MultipartFile file,
                               @RequestParam(required = false) String title,
                               @RequestParam(required = false) Long caseId) {
        return documents.upload(file, title, "Client upload", caseId, null, true, CurrentUser.get());
    }

    @GetMapping("/appointments")
    public List<AppointmentView> appointments() { return appointments.forClient(CurrentUser.id()); }

    @GetMapping("/payments")
    public List<PaymentView> payments() { return portal.payments(CurrentUser.id()); }

    @GetMapping("/messages")
    public List<ContactView> messages() { return contact.forClient(CurrentUser.id()); }

    @PostMapping("/messages")
    @ResponseStatus(HttpStatus.CREATED)
    public ContactView sendMessage(@Valid @RequestBody PortalMessageRequest req) {
        return contact.fromClient(CurrentUser.id(), req);
    }
}
