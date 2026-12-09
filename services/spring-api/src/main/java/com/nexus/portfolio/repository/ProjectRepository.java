package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ProjectEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<ProjectEntity, UUID> {
    @EntityGraph(attributePaths = {"technologies"})
    List<ProjectEntity> findByStatusOrderBySortOrderAsc(String status);

    @EntityGraph(attributePaths = {"technologies"})
    List<ProjectEntity> findAllByOrderBySortOrderAsc();
}
