package com.nexus.portfolio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nexus.portfolio.api.HealthController;
import com.nexus.portfolio.api.PublicPortfolioController;
import com.nexus.portfolio.config.AdminSessionFilter;
import com.nexus.portfolio.config.SecurityConfig;
import com.nexus.portfolio.repository.*;
import com.nexus.portfolio.service.StorageService;
import java.util.Objects;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({HealthController.class, PublicPortfolioController.class})
@Import({SecurityConfig.class, AdminSessionFilter.class})
class PublicPortfolioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean private AdminUserRepository adminUserRepository;
    @MockitoBean private ProfileRepository profileRepository;
    @MockitoBean private AboutSectionRepository aboutSectionRepository;
    @MockitoBean private SkillRepository skillRepository;
    @MockitoBean private EducationRepository educationRepository;
    @MockitoBean private ExperienceRepository experienceRepository;
    @MockitoBean private ProjectRepository projectRepository;
    @MockitoBean private CertificationRepository certificationRepository;
    @MockitoBean private NavigationItemRepository navigationItemRepository;
    @MockitoBean private SiteSettingRepository siteSettingRepository;
    @MockitoBean private ResumeRepository resumeRepository;
    @MockitoBean private MediaAssetRepository mediaAssetRepository;
    @MockitoBean private ContactMessageRepository contactMessageRepository;
    @MockitoBean private StorageService storageService;

    @Test
    void healthEndpointReturnsUp() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.service").value("nexus-spring-api"))
            .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    void contactEndpointRejectsInvalidPayload() throws Exception {
        mockMvc.perform(
                post("/api/v1/public/contact")
                    .contentType(Objects.requireNonNull(MediaType.APPLICATION_JSON))
                    .content("{\"name\":\"\",\"email\":\"bad\",\"subject\":\"x\",\"message\":\"short\"}")
            )
            .andExpect(status().isBadRequest());
    }
}
