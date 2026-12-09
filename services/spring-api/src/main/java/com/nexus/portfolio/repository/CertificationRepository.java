package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.CertificationEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CertificationRepository extends JpaRepository<CertificationEntity, UUID> {
    List<CertificationEntity> findByStatusOrderByUpdatedAtDesc(String status);
    List<CertificationEntity> findAllByOrderByUpdatedAtDesc();
}
