package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ActivityLogEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepository extends JpaRepository<ActivityLogEntity, UUID> {
    List<ActivityLogEntity> findTop30ByOrderByCreatedAtDesc();
}
