package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface HearingRepository extends JpaRepository<Hearing, Long> {
    List<Hearing> findAllByOrderByHearingDateDesc();
    List<Hearing> findByLegalCaseClientIdOrderByHearingDateDesc(Long clientId);
    List<Hearing> findByLegalCaseIdOrderByHearingDateDesc(Long caseId);
    List<Hearing> findByHearingDateBetweenOrderByHearingDateAsc(LocalDate from, LocalDate to);
    long countByHearingDateGreaterThanEqualAndStatus(LocalDate from, Enums.HearingStatus status);
    void deleteByLegalCaseId(Long caseId);
    List<Hearing> findByHearingDateGreaterThanEqualAndStatusOrderByHearingDateAsc(LocalDate from, Enums.HearingStatus status);
}
