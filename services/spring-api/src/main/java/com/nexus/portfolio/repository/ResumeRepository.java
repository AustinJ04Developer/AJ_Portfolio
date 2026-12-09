package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ResumeEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResumeRepository extends JpaRepository<ResumeEntity, UUID> {
    Optional<ResumeEntity> findFirstByIsActiveTrueOrderByUpdatedAtDesc();
    List<ResumeEntity> findAllByOrderByUpdatedAtDesc();
}
