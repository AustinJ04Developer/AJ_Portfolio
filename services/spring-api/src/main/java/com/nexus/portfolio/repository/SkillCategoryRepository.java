package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.SkillCategoryEntity;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillCategoryRepository extends JpaRepository<SkillCategoryEntity, UUID> {
    Optional<SkillCategoryEntity> findBySlug(String slug);
    List<SkillCategoryEntity> findAllByOrderBySortOrderAsc();
}
