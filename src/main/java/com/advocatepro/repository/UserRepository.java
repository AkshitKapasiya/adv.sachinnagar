package com.advocatepro.repository;

import com.advocatepro.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRoleOrderByCreatedAtDesc(Role role);
    List<User> findByRoleInOrderByCreatedAtDesc(List<Role> roles);
    List<User> findByRoleInAndActiveTrue(List<Role> roles);
    long countByRole(Role role);
}
