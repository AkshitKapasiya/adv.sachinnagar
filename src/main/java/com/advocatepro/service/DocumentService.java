package com.advocatepro.service;

import com.advocatepro.dto.DocumentDtos.*;
import com.advocatepro.entity.*;
import com.advocatepro.exception.ApiException;
import com.advocatepro.repository.DocumentRepository;
import com.advocatepro.repository.LegalCaseRepository;
import com.advocatepro.repository.UserRepository;
import com.advocatepro.security.UserPrincipal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.PathResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Stores uploaded documents outside the web root under random names. Files are only served through
 * an authenticated endpoint that checks ownership.
 */
@Service
@Transactional
public class DocumentService {
    private static final Logger log = LoggerFactory.getLogger(DocumentService.class);
    private static final Set<String> ALLOWED = Set.of("pdf", "doc", "docx", "xls", "xlsx", "txt", "jpg", "jpeg", "png", "webp");

    private final DocumentRepository repo;
    private final LegalCaseRepository cases;
    private final UserRepository users;
    private final NotificationService notifications;
    private final Path root;

    public DocumentService(DocumentRepository repo, LegalCaseRepository cases, UserRepository users,
                           NotificationService notifications, @Value("${app.upload-dir}") String uploadDir) throws IOException {
        this.repo = repo;
        this.cases = cases;
        this.users = users;
        this.notifications = notifications;
        this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    @Transactional(readOnly = true)
    public List<DocumentView> list() {
        return repo.findAllByOrderByCreatedAtDesc().stream().map(DocumentView::from).toList();
    }

    @Transactional(readOnly = true)
    public List<DocumentView> forClient(Long clientId) {
        return repo.findByClientIdAndVisibleToClientTrueOrderByCreatedAtDesc(clientId).stream().map(DocumentView::from).toList();
    }

    public DocumentView upload(MultipartFile file, String title, String category, Long caseId, Long clientId,
                               Boolean visibleToClient, UserPrincipal uploader) {
        if (file == null || file.isEmpty()) throw ApiException.badRequest("Please choose a file to upload");
        String original = Paths.get(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename())
                .getFileName().toString();
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT) : "";
        if (!ALLOWED.contains(ext)) {
            throw ApiException.badRequest("File type not allowed. Allowed: pdf, doc, docx, xls, xlsx, txt, jpg, jpeg, png, webp");
        }

        LegalCase legalCase = caseId == null ? null : cases.findById(caseId).orElseThrow(() -> ApiException.notFound("Case"));
        User client;
        if (uploader.isClient()) {
            client = users.findById(uploader.getId()).orElseThrow();
            if (legalCase != null && !legalCase.getClient().getId().equals(client.getId())) throw ApiException.notFound("Case");
            visibleToClient = true;
        } else if (legalCase != null) {
            client = legalCase.getClient();
        } else if (clientId != null) {
            client = users.findById(clientId).orElseThrow(() -> ApiException.notFound("Client"));
        } else {
            client = null;
        }

        String stored = UUID.randomUUID() + "." + ext;
        Path target = root.resolve(stored).normalize();
        if (!target.startsWith(root)) throw ApiException.badRequest("Invalid file name");
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Could not store file", e);
        }

        Document d = new Document();
        d.setTitle(title == null || title.isBlank() ? original : title.trim());
        d.setOriginalFilename(original);
        d.setStoredFilename(stored);
        d.setContentType(file.getContentType());
        d.setSizeBytes(file.getSize());
        d.setCategory(category);
        d.setVisibleToClient(visibleToClient == null || visibleToClient);
        d.setLegalCase(legalCase);
        d.setClient(client);
        d.setUploadedBy(users.findById(uploader.getId()).orElse(null));
        repo.save(d);

        if (uploader.isClient()) {
            notifications.notifyStaff("Client uploaded a document",
                    uploader.getFullName() + " uploaded \"" + d.getTitle() + "\".", "DOCUMENT", "documents");
        } else if (client != null && d.isVisibleToClient()) {
            notifications.notify(client, "New document shared",
                    "\"" + d.getTitle() + "\" has been added to your file.", "DOCUMENT", "documents");
        }
        return DocumentView.from(d);
    }

    public DocumentView update(Long id, DocumentUpdateRequest req) {
        Document d = find(id);
        if (req.title() != null && !req.title().isBlank()) d.setTitle(req.title().trim());
        if (req.category() != null) d.setCategory(req.category());
        if (req.visibleToClient() != null) d.setVisibleToClient(req.visibleToClient());
        return DocumentView.from(d);
    }

    /** Staff may download any document; a client only their own shared documents. */
    @Transactional(readOnly = true)
    public Download download(Long id, UserPrincipal caller) {
        Document d = find(id);
        if (caller.isClient()) {
            if (d.getClient() == null || !d.getClient().getId().equals(caller.getId()) || !d.isVisibleToClient()) {
                throw ApiException.notFound("Document");
            }
        }
        Path p = root.resolve(d.getStoredFilename()).normalize();
        if (!p.startsWith(root) || !Files.exists(p)) throw ApiException.notFound("File");
        return new Download(new PathResource(p), d.getOriginalFilename(),
                d.getContentType() == null ? "application/octet-stream" : d.getContentType());
    }

    public void delete(Long id) {
        Document d = find(id);
        removeFile(d);
        repo.delete(d);
    }

    public void deleteForCase(Long caseId) {
        repo.findByLegalCaseId(caseId).forEach(d -> { removeFile(d); repo.delete(d); });
    }

    private void removeFile(Document d) {
        try {
            Files.deleteIfExists(root.resolve(d.getStoredFilename()).normalize());
        } catch (IOException e) {
            log.warn("Could not delete file {}", d.getStoredFilename(), e);
        }
    }

    private Document find(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Document"));
    }

    public record Download(Resource resource, String filename, String contentType) {}
}
