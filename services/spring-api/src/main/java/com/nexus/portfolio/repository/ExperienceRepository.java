package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ExperienceEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExperienceRepository extends JpaRepository<ExperienceEntity, UUID> {
    List<ExperienceEntity> findByStatusOrderBySortOrderAsc(String status);
    List<ExperienceEntity> findAllByOrderBySortOrderAsc();
}
