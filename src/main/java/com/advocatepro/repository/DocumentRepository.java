package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findAllByOrderByCreatedAtDesc();
    List<Document> findByClientIdAndVisibleToClientTrueOrderByCreatedAtDesc(Long clientId);
    List<Document> findByLegalCaseId(Long caseId);
}
