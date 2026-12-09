package com.nexus.portfolio.service;

import com.nexus.portfolio.domain.ActivityLogEntity;
import com.nexus.portfolio.domain.AdminUserEntity;
import com.nexus.portfolio.repository.ActivityLogRepository;
import java.util.UUID;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    private final ActivityLogRepository activityLogRepository;

    public AuditLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public void log(String action, String entityType, UUID entityId, String details) {
        var entry = new ActivityLogEntity();
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof AdminUserEntity admin) {
            entry.setAdminUserId(admin.getId());
        }
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId);
        entry.setDetails(details);
        activityLogRepository.save(entry);
    }
}
