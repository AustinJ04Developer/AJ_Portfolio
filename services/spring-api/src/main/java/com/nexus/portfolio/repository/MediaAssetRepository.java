package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.MediaAssetEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaAssetRepository extends JpaRepository<MediaAssetEntity, UUID> {
    List<MediaAssetEntity> findAllByOrderByCreatedAtDesc();
}
