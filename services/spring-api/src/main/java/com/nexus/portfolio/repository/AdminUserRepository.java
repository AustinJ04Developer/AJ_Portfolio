package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.AdminUserEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminUserRepository extends JpaRepository<AdminUserEntity, UUID> {
    Optional<AdminUserEntity> findByEmailIgnoreCase(String email);
}
