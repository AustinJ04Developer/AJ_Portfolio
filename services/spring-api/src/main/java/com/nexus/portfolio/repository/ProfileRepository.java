package com.nexus.portfolio.repository;

import com.nexus.portfolio.domain.ProfileEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProfileRepository extends JpaRepository<ProfileEntity, UUID> {
    Optional<ProfileEntity> findFirstByStatusOrderByUpdatedAtDesc(String status);
}
