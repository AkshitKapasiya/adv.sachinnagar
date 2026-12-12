package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findAllByOrderByPreferredDateDescCreatedAtDesc();
    List<Appointment> findByAdvocateIdIsNullOrAdvocateId(Long advocateId);
    List<Appointment> findByClientId(Long clientId);
    List<Appointment> findByClientIdOrEmailIgnoreCaseOrderByPreferredDateDesc(Long clientId, String email);
    long countByStatus(Enums.AppointmentStatus status);
    List<Appointment> findByCreatedAtGreaterThanEqual(java.time.LocalDateTime from);
}
