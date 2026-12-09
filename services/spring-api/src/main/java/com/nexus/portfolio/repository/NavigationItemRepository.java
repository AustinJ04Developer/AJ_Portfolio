package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.NavigationItemEntity;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NavigationItemRepository extends JpaRepository<NavigationItemEntity, UUID> {
    List<NavigationItemEntity> findAllByOrderBySortOrderAsc();
    List<NavigationItemEntity> findByVisibleTrueOrderBySortOrderAsc();
}
