package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AdvocateRepository extends JpaRepository<Advocate, Long> {
    List<Advocate> findByActiveTrueOrderByDisplayOrderAscIdAsc();
    List<Advocate> findAllByOrderByDisplayOrderAscIdAsc();
    Optional<Advocate> findByUserId(Long userId);
}
