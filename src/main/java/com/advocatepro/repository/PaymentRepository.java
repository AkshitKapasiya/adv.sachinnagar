package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findAllByOrderByCreatedAtDesc();
    List<Payment> findByClientIdOrderByCreatedAtDesc(Long clientId);
    List<Payment> findByLegalCaseId(Long caseId);
    @Query("select coalesce(sum(p.amount),0) from Payment p where p.status = :status")
    java.math.BigDecimal sumByStatus(Enums.PaymentStatus status);
    List<Payment> findByStatusAndPaidDateGreaterThanEqual(Enums.PaymentStatus status, LocalDate from);
}
