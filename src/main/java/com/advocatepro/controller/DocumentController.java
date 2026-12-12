package com.advocatepro.controller;

import com.advocatepro.dto.DocumentDtos.*;
import com.advocatepro.security.CurrentUser;
import com.advocatepro.service.DocumentService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
public class DocumentController {
    private final DocumentService documents;

    public DocumentController(DocumentService documents) { this.documents = documents; }

    @GetMapping("/api/admin/documents")
    @PreAuthorize(Roles.STAFF_ANY)
    public List<DocumentView> list() { return documents.list(); }

    @PostMapping(value = "/api/admin/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize(Roles.STAFF_ANY)
    @ResponseStatus(HttpStatus.CREATED)
    public DocumentView upload(@RequestParam("file") MultipartFile file,
                               @RequestParam(required = false) String title,
                               @RequestParam(required = false) String category,
                               @RequestParam(required = false) Long caseId,
                               @RequestParam(required = false) Long clientId,
                               @RequestParam(required = false) Boolean visibleToClient) {
        return documents.upload(file, title, category, caseId, clientId, visibleToClient, CurrentUser.get());
    }

    @PutMapping("/api/admin/documents/{id}")
    @PreAuthorize(Roles.STAFF_ANY)
    public DocumentView update(@PathVariable Long id, @RequestBody DocumentUpdateRequest req) {
        return documents.update(id, req);
    }

    @DeleteMapping("/api/admin/documents/{id}")
    @PreAuthorize(Roles.LEGAL)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { documents.delete(id); }

    /** Shared download endpoint: ownership is enforced in the service for clients. */
    @GetMapping("/api/documents/{id}/download")
    public ResponseEntity<?> download(@PathVariable Long id) {
        var d = documents.download(id, CurrentUser.get());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(d.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(d.filename(), StandardCharsets.UTF_8).build().toString())
                .header("X-Content-Type-Options", "nosniff")
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .body(d.resource());
    }
}
