package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.SiteSettingEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SiteSettingRepository extends JpaRepository<SiteSettingEntity, String> {
    List<SiteSettingEntity> findByCategory(String category);
}
