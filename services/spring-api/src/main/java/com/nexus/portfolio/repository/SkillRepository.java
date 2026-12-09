package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.SkillEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface SkillRepository extends JpaRepository<SkillEntity, UUID> {
    @Query("SELECT s FROM SkillEntity s JOIN FETCH s.category WHERE s.status = :status ORDER BY s.sortOrder ASC")
    List<SkillEntity> findAllPublishedWithCategory(String status);

    @Query("SELECT s FROM SkillEntity s JOIN FETCH s.category ORDER BY s.sortOrder ASC")
    List<SkillEntity> findAllWithCategory();
}
