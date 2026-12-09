package com.nexus.portfolio.api;

import com.nexus.portfolio.api.dto.ContactRequest;
import com.nexus.portfolio.domain.ContactMessageEntity;
import com.nexus.portfolio.repository.*;
import com.nexus.portfolio.service.StorageService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.util.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public")
public class PublicPortfolioController {

    private static final String PUBLISHED = "PUBLISHED";

    private final ProfileRepository profileRepository;
    private final AboutSectionRepository aboutRepository;
    private final SkillRepository skillRepository;
    private final EducationRepository educationRepository;
    private final ExperienceRepository experienceRepository;
    private final ProjectRepository projectRepository;
    private final CertificationRepository certificationRepository;
    private final NavigationItemRepository navigationRepository;
    private final SiteSettingRepository settingRepository;
    private final ResumeRepository resumeRepository;
    private final MediaAssetRepository mediaRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final StorageService storageService;

    public PublicPortfolioController(
        ProfileRepository profileRepository,
        AboutSectionRepository aboutRepository,
        SkillRepository skillRepository,
        EducationRepository educationRepository,
        ExperienceRepository experienceRepository,
        ProjectRepository projectRepository,
        CertificationRepository certificationRepository,
        NavigationItemRepository navigationRepository,
        SiteSettingRepository settingRepository,
        ResumeRepository resumeRepository,
        MediaAssetRepository mediaRepository,
        ContactMessageRepository contactMessageRepository,
        StorageService storageService
    ) {
        this.profileRepository = profileRepository;
        this.aboutRepository = aboutRepository;
        this.skillRepository = skillRepository;
        this.educationRepository = educationRepository;
        this.experienceRepository = experienceRepository;
        this.projectRepository = projectRepository;
        this.certificationRepository = certificationRepository;
        this.navigationRepository = navigationRepository;
        this.settingRepository = settingRepository;
        this.resumeRepository = resumeRepository;
        this.mediaRepository = mediaRepository;
        this.contactMessageRepository = contactMessageRepository;
        this.storageService = storageService;
    }

    @GetMapping("/portfolio")
    public Map<String, Object> getPublishedPortfolio() {
        var profile = profileRepository.findFirstByStatusOrderByUpdatedAtDesc(PUBLISHED).orElse(null);
        var about = aboutRepository.findByStatusOrderBySortOrderAsc(PUBLISHED);
        var skills = skillRepository.findAllPublishedWithCategory(PUBLISHED).stream()
            .map(s -> Map.of(
                "id", s.getSlug(),
                "name", s.getName(),
                "category", s.getCategory().getName(),
                "summary", s.getSummary() != null ? s.getSummary() : "",
                "energySignature", s.getEnergySignature()
            ))
            .toList();

        var projects = projectRepository.findByStatusOrderBySortOrderAsc(PUBLISHED).stream()
            .map(p -> Map.ofEntries(
                Map.entry("id", p.getSlug()),
                Map.entry("title", p.getTitle()),
                Map.entry("codename", p.getCodename() != null ? p.getCodename() : ""),
                Map.entry("category", p.getCategory()),
                Map.entry("shortDescription", p.getShortDescription()),
                Map.entry("problemStatement", p.getProblemStatement() != null ? p.getProblemStatement() : ""),
                Map.entry("proposedSolution", p.getProposedSolution() != null ? p.getProposedSolution() : ""),
                Map.entry("architectureOverview", p.getArchitectureOverview() != null ? p.getArchitectureOverview() : ""),
                Map.entry("outcomesPlaceholder", p.getOutcomes() != null ? p.getOutcomes() : ""),
                Map.entry("technologies", p.getTechnologies().stream().map(t -> t.getSlug()).toList()),
                Map.entry("featured", p.isFeatured()),
                Map.entry("githubUrl", p.getGithubUrl() != null ? p.getGithubUrl() : ""),
                Map.entry("liveUrl", p.getLiveUrl() != null ? p.getLiveUrl() : "")
            ))
            .toList();

        var education = educationRepository.findByStatusOrderBySortOrderAsc(PUBLISHED);
        var experience = experienceRepository.findByStatusOrderBySortOrderAsc(PUBLISHED);
        var certifications = certificationRepository.findByStatusOrderByUpdatedAtDesc(PUBLISHED);
        var navigation = navigationRepository.findByVisibleTrueOrderBySortOrderAsc();

        Map<String, String> settingsMap = new LinkedHashMap<>();
        settingRepository.findAll().forEach(s -> settingsMap.put(s.getSettingKey(), s.getSettingValue()));

        var activeResume = resumeRepository.findFirstByIsActiveTrueOrderByUpdatedAtDesc().orElse(null);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("profile", profile != null ? Map.of(
            "displayName", profile.getDisplayName(),
            "headline", profile.getHeadline(),
            "tagline", profile.getTagline() != null ? profile.getTagline() : "",
            "shortBio", profile.getShortBio(),
            "locationPlaceholder", profile.getLocationLabel() != null ? profile.getLocationLabel() : "",
            "availabilityStatus", profile.getAvailabilityStatus() != null ? profile.getAvailabilityStatus() : "",
            "githubUrl", profile.getGithubUrl() != null ? profile.getGithubUrl() : "",
            "linkedinUrl", profile.getLinkedinUrl() != null ? profile.getLinkedinUrl() : ""
        ) : Map.of());
        response.put("about", about);
        response.put("skills", skills);
        response.put("education", education);
        response.put("experience", experience);
        response.put("projects", projects);
        response.put("certifications", certifications);
        response.put("navigation", navigation);
        response.put("settings", settingsMap);
        response.put("activeResume", activeResume != null ? Map.of(
            "title", activeResume.getTitle(),
            "downloadUrl", activeResume.getMediaAssetId() != null
                ? "/api/v1/public/media/" + activeResume.getMediaAssetId()
                : (activeResume.getExternalUrl() != null ? activeResume.getExternalUrl() : "")
        ) : null);

        return response;
    }

    @GetMapping("/media/{id}")
    public ResponseEntity<byte[]> serveMedia(@PathVariable UUID id) throws IOException {
        var asset = mediaRepository.findById(Objects.requireNonNull(id)).orElse(null);
        if (asset == null) {
            return ResponseEntity.notFound().build();
        }
        byte[] bytes = storageService.load(asset.getStorageKey());
        if (bytes == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + asset.getFileName() + "\"")
            .contentType(MediaType.parseMediaType(Objects.requireNonNull(asset.getMimeType())))
            .body(bytes);
    }

    @PostMapping("/contact")
    public ResponseEntity<Map<String, Object>> submitContact(@Valid @RequestBody ContactRequest request) {
        var entity = new ContactMessageEntity();
        entity.setSenderName(request.name().trim());
        entity.setSenderEmail(request.email().trim());
        entity.setSubject(request.subject().trim());
        entity.setMessage(request.message().trim());

        var saved = contactMessageRepository.save(entity);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "id", saved.getId().toString(),
            "status", saved.getStatus(),
            "message", "Transmission received and persisted."
        ));
    }
}
