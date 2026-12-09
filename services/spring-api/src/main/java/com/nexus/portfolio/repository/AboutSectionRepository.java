package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.AboutSectionEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AboutSectionRepository extends JpaRepository<AboutSectionEntity, UUID> {
    Optional<AboutSectionEntity> findBySectionKey(String sectionKey);
    List<AboutSectionEntity> findByStatusOrderBySortOrderAsc(String status);
}
