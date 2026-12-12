package com.advocatepro.dto;

import com.advocatepro.entity.Document;
import java.time.LocalDateTime;

public final class DocumentDtos {
    private DocumentDtos() {}

    public record DocumentView(Long id, String title, String originalFilename, String contentType, long sizeBytes,
                               String category, boolean visibleToClient, Long caseId, String caseNumber,
                               Long clientId, String clientName, String uploadedByName, LocalDateTime createdAt) {
        public static DocumentView from(Document d) {
            return new DocumentView(d.getId(), d.getTitle(), d.getOriginalFilename(), d.getContentType(),
                    d.getSizeBytes(), d.getCategory(), d.isVisibleToClient(),
                    d.getLegalCase() != null ? d.getLegalCase().getId() : null,
                    d.getLegalCase() != null ? d.getLegalCase().getCaseNumber() : null,
                    d.getClient() != null ? d.getClient().getId() : null,
                    d.getClient() != null ? d.getClient().getFullName() : null,
                    d.getUploadedBy() != null ? d.getUploadedBy().getFullName() : null,
                    d.getCreatedAt());
        }
    }

    public record DocumentUpdateRequest(String title, String category, Boolean visibleToClient) {}
}
