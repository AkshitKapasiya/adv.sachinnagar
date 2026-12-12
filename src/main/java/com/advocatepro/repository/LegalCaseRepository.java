package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LegalCaseRepository extends JpaRepository<LegalCase, Long> {
    List<LegalCase> findByClientIdOrderByCreatedAtDesc(Long clientId);
    List<LegalCase> findByAdvocateIdOrderByCreatedAtDesc(Long advocateId);
    List<LegalCase> findAllByOrderByCreatedAtDesc();
    boolean existsByCaseNumber(String caseNumber);
    long countByStatusIn(List<Enums.CaseStatus> statuses);
    @Query("select c.status, count(c) from LegalCase c group by c.status")
    List<Object[]> countByStatus();
    @Query("select c.caseType, count(c) from LegalCase c group by c.caseType")
    List<Object[]> countByType();
}
