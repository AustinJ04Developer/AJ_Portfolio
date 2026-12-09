package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ContactMessageEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContactMessageRepository extends JpaRepository<ContactMessageEntity, UUID> {
    List<ContactMessageEntity> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
