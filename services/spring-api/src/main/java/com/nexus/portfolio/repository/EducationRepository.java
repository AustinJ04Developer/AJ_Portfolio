package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.EducationEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EducationRepository extends JpaRepository<EducationEntity, UUID> {
    List<EducationEntity> findByStatusOrderBySortOrderAsc(String status);
    List<EducationEntity> findAllByOrderBySortOrderAsc();
}
