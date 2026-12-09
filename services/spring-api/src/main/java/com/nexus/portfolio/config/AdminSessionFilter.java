package com.nexus.portfolio.config;

import com.nexus.portfolio.repository.AdminUserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class AdminSessionFilter extends OncePerRequestFilter {

    private final AdminUserRepository adminUserRepository;

    public AdminSessionFilter(AdminUserRepository adminUserRepository) {
        this.adminUserRepository = adminUserRepository;
    }

    @Override
    protected void doFilterInternal(
        @NonNull HttpServletRequest request,
        @NonNull HttpServletResponse response,
        @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        if (SecurityContextHolder.getContext().getAuthentication() == null && request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("nexus_admin_session".equals(cookie.getName()) && cookie.getValue() != null && !cookie.getValue().isBlank()) {
                    try {
                        UUID adminId = UUID.fromString(cookie.getValue());
                        adminUserRepository.findById(Objects.requireNonNull(adminId)).ifPresent(user -> {
                            if (user.isActive()) {
                                var auth = new UsernamePasswordAuthenticationToken(
                                    user,
                                    null,
                                    List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                                );
                                SecurityContextHolder.getContext().setAuthentication(auth);
                            }
                        });
                    } catch (IllegalArgumentException ignored) {
                        // Ignore malformed cookie
                    }
                    break;
                }
            }
        }
        filterChain.doFilter(request, response);
    }
}
