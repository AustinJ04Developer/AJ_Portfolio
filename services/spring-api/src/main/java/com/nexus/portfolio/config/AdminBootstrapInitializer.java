package com.nexus.portfolio.config;

import com.nexus.portfolio.domain.AdminUserEntity;
import com.nexus.portfolio.repository.AdminUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Bootstraps the initial administrator account from environment variables
 * when the `admin_users` table is empty. Never hardcodes credentials.
 */
@Component
public class AdminBootstrapInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapInitializer.class);

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${nexus.admin.bootstrap-email:}")
    private String bootstrapEmail;

    @Value("${nexus.admin.bootstrap-password:}")
    private String bootstrapPassword;

    public AdminBootstrapInitializer(
        AdminUserRepository adminUserRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private static String unquote(String value) {
        if (value == null) return "";
        String trimmed = value.trim();
        if (trimmed.length() >= 2 &&
            ((trimmed.startsWith("\"") && trimmed.endsWith("\"")) ||
             (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
            return trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminUserRepository.count() > 0) {
            return;
        }
        String email = unquote(bootstrapEmail).toLowerCase();
        String password = unquote(bootstrapPassword);
        if (email.isBlank() || password.isBlank()) {
            log.warn("No admin_users exist and ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD are not set.");
            return;
        }

        var admin = new AdminUserEntity();
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setDisplayName("NEXUS Administrator");
        adminUserRepository.save(admin);

        log.info("Bootstrapped initial administrator account for {}", admin.getEmail());
    }
}
