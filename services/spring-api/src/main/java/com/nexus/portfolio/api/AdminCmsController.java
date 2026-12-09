package com.nexus.portfolio.api;

import com.nexus.portfolio.domain.*;
import com.nexus.portfolio.repository.*;
import com.nexus.portfolio.service.AuditLogService;
import com.nexus.portfolio.service.StorageService;
import java.io.IOException;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminCmsController {

    private final ProfileRepository profileRepo;
    private final AboutSectionRepository aboutRepo;
    private final SkillCategoryRepository skillCategoryRepo;
    private final SkillRepository skillRepo;
    private final EducationRepository educationRepo;
    private final ExperienceRepository experienceRepo;
    private final ProjectRepository projectRepo;
    private final CertificationRepository certificationRepo;
    private final MediaAssetRepository mediaRepo;
    private final ResumeRepository resumeRepo;
    private final ContactMessageRepository messageRepo;
    private final NavigationItemRepository navRepo;
    private final SiteSettingRepository settingRepo;
    private final AdminUserRepository adminUserRepo;
    private final ActivityLogRepository activityLogRepo;
    private final AuditLogService auditLog;
    private final StorageService storageService;

    public AdminCmsController(
        ProfileRepository profileRepo,
        AboutSectionRepository aboutRepo,
        SkillCategoryRepository skillCategoryRepo,
        SkillRepository skillRepo,
        EducationRepository educationRepo,
        ExperienceRepository experienceRepo,
        ProjectRepository projectRepo,
        CertificationRepository certificationRepo,
        MediaAssetRepository mediaRepo,
        ResumeRepository resumeRepo,
        ContactMessageRepository messageRepo,
        NavigationItemRepository navRepo,
        SiteSettingRepository settingRepo,
        AdminUserRepository adminUserRepo,
        ActivityLogRepository activityLogRepo,
        AuditLogService auditLog,
        StorageService storageService
    ) {
        this.profileRepo = profileRepo;
        this.aboutRepo = aboutRepo;
        this.skillCategoryRepo = skillCategoryRepo;
        this.skillRepo = skillRepo;
        this.educationRepo = educationRepo;
        this.experienceRepo = experienceRepo;
        this.projectRepo = projectRepo;
        this.certificationRepo = certificationRepo;
        this.mediaRepo = mediaRepo;
        this.resumeRepo = resumeRepo;
        this.messageRepo = messageRepo;
        this.navRepo = navRepo;
        this.settingRepo = settingRepo;
        this.adminUserRepo = adminUserRepo;
        this.activityLogRepo = activityLogRepo;
        this.auditLog = auditLog;
        this.storageService = storageService;
    }

    // 1. Dashboard Overview
    @GetMapping("/dashboard")
    public Map<String, Object> dashboard() {
        return Map.of(
            "stats", Map.of(
                "projects", projectRepo.count(),
                "skills", skillRepo.count(),
                "certifications", certificationRepo.count(),
                "education", educationRepo.count(),
                "experience", experienceRepo.count(),
                "newMessages", messageRepo.countByStatus("NEW"),
                "mediaAssets", mediaRepo.count()
            ),
            "recentActivity", activityLogRepo.findTop30ByOrderByCreatedAtDesc()
        );
    }

    // 2. Profile
    @GetMapping("/profile")
    public ResponseEntity<ProfileEntity> getProfile() {
        return profileRepo.findAll().stream().findFirst()
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    public ProfileEntity updateProfile(@RequestBody Map<String, String> body) {
        var entity = profileRepo.findAll().stream().findFirst().orElseGet(ProfileEntity::new);
        entity.setDisplayName(body.getOrDefault("displayName", entity.getDisplayName() != null ? entity.getDisplayName() : "[YOUR NAME]"));
        entity.setHeadline(body.getOrDefault("headline", entity.getHeadline() != null ? entity.getHeadline() : ""));
        entity.setTagline(body.getOrDefault("tagline", entity.getTagline()));
        entity.setShortBio(body.getOrDefault("shortBio", entity.getShortBio() != null ? entity.getShortBio() : ""));
        entity.setLocationLabel(body.getOrDefault("locationLabel", entity.getLocationLabel()));
        entity.setAvailabilityStatus(body.getOrDefault("availabilityStatus", entity.getAvailabilityStatus()));
        entity.setGithubUrl(body.getOrDefault("githubUrl", entity.getGithubUrl()));
        entity.setLinkedinUrl(body.getOrDefault("linkedinUrl", entity.getLinkedinUrl()));
        entity.setStatus(body.getOrDefault("status", "PUBLISHED"));
        entity.setUpdatedAt(OffsetDateTime.now());
        var saved = profileRepo.save(entity);
        auditLog.log("UPDATE_PROFILE", "profile", saved.getId(), "Updated profile (" + saved.getStatus() + ")");
        return saved;
    }

    // 3. About
    @GetMapping("/about")
    public List<AboutSectionEntity> getAbout() {
        return aboutRepo.findAll();
    }

    @PutMapping("/about")
    public AboutSectionEntity upsertAbout(@RequestBody Map<String, String> body) {
        String key = body.getOrDefault("sectionKey", "biography");
        var entity = aboutRepo.findBySectionKey(key).orElseGet(AboutSectionEntity::new);
        entity.setSectionKey(key);
        entity.setTitle(body.getOrDefault("title", key));
        entity.setContent(body.getOrDefault("content", ""));
        entity.setStatus(body.getOrDefault("status", "PUBLISHED"));
        entity.setUpdatedAt(OffsetDateTime.now());
        var saved = aboutRepo.save(entity);
        auditLog.log("UPSERT_ABOUT", "about_sections", saved.getId(), "Saved about section: " + key);
        return saved;
    }

    // 4. Skills (Full CRUD)
    @GetMapping("/skill-categories")
    public List<SkillCategoryEntity> getSkillCategories() {
        return skillCategoryRepo.findAllByOrderBySortOrderAsc();
    }

    @GetMapping("/skills")
    public List<Map<String, Object>> getSkills() {
        return skillRepo.findAllWithCategory().stream().map(s -> Map.<String, Object>of(
            "id", s.getId(),
            "slug", s.getSlug(),
            "name", s.getName(),
            "categoryId", s.getCategory().getId(),
            "categoryName", s.getCategory().getName(),
            "summary", s.getSummary() != null ? s.getSummary() : "",
            "energySignature", s.getEnergySignature(),
            "sortOrder", s.getSortOrder(),
            "status", s.getStatus()
        )).toList();
    }

    @PostMapping("/skills")
    public ResponseEntity<SkillEntity> createSkill(@RequestBody Map<String, Object> body) {
        var categoryId = UUID.fromString(String.valueOf(body.get("categoryId")));
        var cat = skillCategoryRepo.findById(Objects.requireNonNull(categoryId)).orElseThrow();
        var s = new SkillEntity();
        s.setCategory(cat);
        s.setSlug(String.valueOf(body.get("slug")));
        s.setName(String.valueOf(body.get("name")));
        s.setSummary(body.get("summary") != null ? String.valueOf(body.get("summary")) : "");
        s.setEnergySignature(body.get("energySignature") != null ? String.valueOf(body.get("energySignature")) : "cyan");
        s.setStatus(body.get("status") != null ? String.valueOf(body.get("status")) : "PUBLISHED");
        var saved = skillRepo.save(Objects.requireNonNull(s));
        auditLog.log("CREATE_SKILL", "skills", saved.getId(), "Created skill: " + saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/skills/{id}")
    public SkillEntity updateSkill(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var s = skillRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        if (body.get("name") != null) s.setName(String.valueOf(body.get("name")));
        if (body.get("summary") != null) s.setSummary(String.valueOf(body.get("summary")));
        if (body.get("energySignature") != null) s.setEnergySignature(String.valueOf(body.get("energySignature")));
        if (body.get("status") != null) s.setStatus(String.valueOf(body.get("status")));
        var saved = skillRepo.save(Objects.requireNonNull(s));
        auditLog.log("UPDATE_SKILL", "skills", saved.getId(), "Updated skill: " + saved.getName());
        return saved;
    }

    @DeleteMapping("/skills/{id}")
    public ResponseEntity<Void> deleteSkill(@PathVariable UUID id) {
        skillRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_SKILL", "skills", id, "Deleted skill");
        return ResponseEntity.noContent().build();
    }

    // 5. Education (Full CRUD)
    @GetMapping("/education")
    public List<EducationEntity> getEducation() {
        return educationRepo.findAllByOrderBySortOrderAsc();
    }

    @PostMapping("/education")
    public ResponseEntity<EducationEntity> createEducation(@RequestBody Map<String, Object> body) {
        var e = new EducationEntity();
        applyEducation(e, body);
        var saved = educationRepo.save(Objects.requireNonNull(e));
        auditLog.log("CREATE_EDUCATION", "education", saved.getId(), "Created education: " + saved.getInstitution());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/education/{id}")
    public EducationEntity updateEducation(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var e = educationRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        applyEducation(e, body);
        var saved = educationRepo.save(Objects.requireNonNull(e));
        auditLog.log("UPDATE_EDUCATION", "education", saved.getId(), "Updated education: " + saved.getInstitution());
        return saved;
    }

    @DeleteMapping("/education/{id}")
    public ResponseEntity<Void> deleteEducation(@PathVariable UUID id) {
        educationRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_EDUCATION", "education", id, "Deleted education");
        return ResponseEntity.noContent().build();
    }

    private void applyEducation(EducationEntity e, Map<String, Object> body) {
        if (body.get("institution") != null) e.setInstitution(String.valueOf(body.get("institution")));
        if (body.get("degree") != null) e.setDegree(String.valueOf(body.get("degree")));
        if (body.get("fieldOfStudy") != null) e.setFieldOfStudy(String.valueOf(body.get("fieldOfStudy")));
        if (body.get("description") != null) e.setDescription(String.valueOf(body.get("description")));
        if (body.get("status") != null) e.setStatus(String.valueOf(body.get("status")));
        e.setUpdatedAt(OffsetDateTime.now());
    }

    // 6. Experience (Full CRUD)
    @GetMapping("/experience")
    public List<ExperienceEntity> getExperience() {
        return experienceRepo.findAllByOrderBySortOrderAsc();
    }

    @PostMapping("/experience")
    public ResponseEntity<ExperienceEntity> createExperience(@RequestBody Map<String, Object> body) {
        var e = new ExperienceEntity();
        applyExperience(e, body);
        var saved = experienceRepo.save(Objects.requireNonNull(e));
        auditLog.log("CREATE_EXPERIENCE", "experiences", saved.getId(), "Created experience: " + saved.getOrganization());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/experience/{id}")
    public ExperienceEntity updateExperience(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var e = experienceRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        applyExperience(e, body);
        var saved = experienceRepo.save(Objects.requireNonNull(e));
        auditLog.log("UPDATE_EXPERIENCE", "experiences", saved.getId(), "Updated experience: " + saved.getOrganization());
        return saved;
    }

    @DeleteMapping("/experience/{id}")
    public ResponseEntity<Void> deleteExperience(@PathVariable UUID id) {
        experienceRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_EXPERIENCE", "experiences", id, "Deleted experience");
        return ResponseEntity.noContent().build();
    }

    private void applyExperience(ExperienceEntity e, Map<String, Object> body) {
        if (body.get("organization") != null) e.setOrganization(String.valueOf(body.get("organization")));
        if (body.get("roleTitle") != null) e.setRoleTitle(String.valueOf(body.get("roleTitle")));
        if (body.get("employmentType") != null) e.setEmploymentType(String.valueOf(body.get("employmentType")));
        if (body.get("responsibilities") != null) e.setResponsibilities(String.valueOf(body.get("responsibilities")));
        if (body.get("achievements") != null) e.setAchievements(String.valueOf(body.get("achievements")));
        if (body.get("status") != null) e.setStatus(String.valueOf(body.get("status")));
        e.setUpdatedAt(OffsetDateTime.now());
    }

    // 7. Projects (Full CRUD)
    @GetMapping("/projects")
    public List<ProjectEntity> getProjects() {
        return projectRepo.findAllByOrderBySortOrderAsc();
    }

    @PostMapping("/projects")
    public ResponseEntity<ProjectEntity> createProject(@RequestBody Map<String, Object> body) {
        var p = new ProjectEntity();
        applyProject(p, body);
        var saved = projectRepo.save(Objects.requireNonNull(p));
        auditLog.log("CREATE_PROJECT", "projects", saved.getId(), "Created project: " + saved.getTitle());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/projects/{id}")
    public ProjectEntity updateProject(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var p = projectRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        applyProject(p, body);
        var saved = projectRepo.save(Objects.requireNonNull(p));
        auditLog.log("UPDATE_PROJECT", "projects", saved.getId(), "Updated project: " + saved.getTitle());
        return saved;
    }

    @DeleteMapping("/projects/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable UUID id) {
        projectRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_PROJECT", "projects", id, "Deleted project");
        return ResponseEntity.noContent().build();
    }

    private void applyProject(ProjectEntity p, Map<String, Object> body) {
        if (body.get("slug") != null) p.setSlug(String.valueOf(body.get("slug")));
        if (body.get("title") != null) p.setTitle(String.valueOf(body.get("title")));
        if (body.get("codename") != null) p.setCodename(String.valueOf(body.get("codename")));
        if (body.get("category") != null) p.setCategory(String.valueOf(body.get("category")));
        if (body.get("shortDescription") != null) p.setShortDescription(String.valueOf(body.get("shortDescription")));
        if (body.get("problemStatement") != null) p.setProblemStatement(String.valueOf(body.get("problemStatement")));
        if (body.get("proposedSolution") != null) p.setProposedSolution(String.valueOf(body.get("proposedSolution")));
        if (body.get("architectureOverview") != null) p.setArchitectureOverview(String.valueOf(body.get("architectureOverview")));
        if (body.get("outcomes") != null) p.setOutcomes(String.valueOf(body.get("outcomes")));
        if (body.get("githubUrl") != null) p.setGithubUrl(String.valueOf(body.get("githubUrl")));
        if (body.get("liveUrl") != null) p.setLiveUrl(String.valueOf(body.get("liveUrl")));
        if (body.get("featured") != null) p.setFeatured(Boolean.parseBoolean(String.valueOf(body.get("featured"))));
        if (body.get("status") != null) p.setStatus(String.valueOf(body.get("status")));
    }

    // 8. Certifications (Full CRUD)
    @GetMapping("/certifications")
    public List<CertificationEntity> getCertifications() {
        return certificationRepo.findAllByOrderByUpdatedAtDesc();
    }

    @PostMapping("/certifications")
    public ResponseEntity<CertificationEntity> createCertification(@RequestBody Map<String, Object> body) {
        var c = new CertificationEntity();
        applyCertification(c, body);
        var saved = certificationRepo.save(Objects.requireNonNull(c));
        auditLog.log("CREATE_CERTIFICATION", "certifications", saved.getId(), "Created certification: " + saved.getTitle());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/certifications/{id}")
    public CertificationEntity updateCertification(@PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var c = certificationRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        applyCertification(c, body);
        var saved = certificationRepo.save(Objects.requireNonNull(c));
        auditLog.log("UPDATE_CERTIFICATION", "certifications", saved.getId(), "Updated certification: " + saved.getTitle());
        return saved;
    }

    @DeleteMapping("/certifications/{id}")
    public ResponseEntity<Void> deleteCertification(@PathVariable UUID id) {
        certificationRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_CERTIFICATION", "certifications", id, "Deleted certification");
        return ResponseEntity.noContent().build();
    }

    private void applyCertification(CertificationEntity c, Map<String, Object> body) {
        if (body.get("title") != null) c.setTitle(String.valueOf(body.get("title")));
        if (body.get("issuingOrganization") != null) c.setIssuingOrganization(String.valueOf(body.get("issuingOrganization")));
        if (body.get("credentialId") != null) c.setCredentialId(String.valueOf(body.get("credentialId")));
        if (body.get("verificationUrl") != null) c.setVerificationUrl(String.valueOf(body.get("verificationUrl")));
        if (body.get("category") != null) c.setCategory(String.valueOf(body.get("category")));
        if (body.get("issueDate") != null && !String.valueOf(body.get("issueDate")).isBlank()) {
            c.setIssueDate(LocalDate.parse(String.valueOf(body.get("issueDate"))));
        }
        if (body.get("status") != null) c.setStatus(String.valueOf(body.get("status")));
        c.setUpdatedAt(OffsetDateTime.now());
    }

    // 9. Media Library & 10. Resume
    @GetMapping("/media")
    public List<MediaAssetEntity> getMedia() {
        return mediaRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/media/upload")
    public ResponseEntity<MediaAssetEntity> uploadMedia(
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "altText", required = false) String altText
    ) throws IOException {
        String storageKey = storageService.store(file);
        var asset = new MediaAssetEntity();
        asset.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");
        asset.setStorageKey(storageKey);
        asset.setMimeType(file.getContentType() != null ? file.getContentType() : "application/octet-stream");
        asset.setSizeBytes(file.getSize());
        asset.setAltText(altText);
        var saved = mediaRepo.save(asset);
        auditLog.log("UPLOAD_MEDIA", "media_assets", saved.getId(), "Uploaded: " + saved.getFileName());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/media/{id}")
    public ResponseEntity<Void> deleteMedia(@PathVariable UUID id) throws IOException {
        var asset = mediaRepo.findById(Objects.requireNonNull(id)).orElse(null);
        if (asset != null) {
            storageService.delete(asset.getStorageKey());
            mediaRepo.delete(asset);
            auditLog.log("DELETE_MEDIA", "media_assets", id, "Deleted: " + asset.getFileName());
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/resume")
    public List<ResumeEntity> getResumes() {
        return resumeRepo.findAllByOrderByUpdatedAtDesc();
    }

    @PostMapping("/resume")
    public ResponseEntity<ResumeEntity> uploadResume(@RequestParam("file") MultipartFile file, @RequestParam("title") String title)
        throws IOException {
        String storageKey = storageService.store(file);
        var asset = new MediaAssetEntity();
        asset.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf");
        asset.setStorageKey(storageKey);
        asset.setMimeType(file.getContentType() != null ? file.getContentType() : "application/pdf");
        asset.setSizeBytes(file.getSize());
        var savedAsset = mediaRepo.save(asset);

        // Deactivate previous active resumes
        resumeRepo.findAll().forEach(r -> {
            if (r.isActive()) {
                r.setActive(false);
                resumeRepo.save(r);
            }
        });

        var resume = new ResumeEntity();
        resume.setTitle(title);
        resume.setMediaAssetId(savedAsset.getId());
        resume.setActive(true);
        resume.setStatus("PUBLISHED");
        var savedResume = resumeRepo.save(resume);
        auditLog.log("UPLOAD_RESUME", "resumes", savedResume.getId(), "Uploaded active resume: " + title);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedResume);
    }

    // 11. Contact Messages
    @GetMapping("/messages")
    public List<ContactMessageEntity> getMessages() {
        return messageRepo.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/messages/{id}/status")
    public ContactMessageEntity updateMessageStatus(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        var msg = messageRepo.findById(Objects.requireNonNull(id)).orElseThrow();
        msg.setStatus(body.getOrDefault("status", "READ"));
        msg.setUpdatedAt(OffsetDateTime.now());
        var saved = messageRepo.save(msg);
        auditLog.log("UPDATE_MESSAGE_STATUS", "contact_messages", saved.getId(), "Status -> " + saved.getStatus());
        return saved;
    }

    @DeleteMapping("/messages/{id}")
    public ResponseEntity<Void> deleteMessage(@PathVariable UUID id) {
        messageRepo.deleteById(Objects.requireNonNull(id));
        auditLog.log("DELETE_MESSAGE", "contact_messages", id, "Deleted contact message");
        return ResponseEntity.noContent().build();
    }

    // 12. Navigation
    @GetMapping("/navigation")
    public List<NavigationItemEntity> getNavigation() {
        return navRepo.findAllByOrderBySortOrderAsc();
    }

    @PutMapping("/navigation")
    public List<NavigationItemEntity> saveNavigation(@RequestBody List<Map<String, Object>> items) {
        navRepo.deleteAll();
        List<NavigationItemEntity> saved = new ArrayList<>();
        int idx = 0;
        for (var item : items) {
            var nav = new NavigationItemEntity();
            nav.setLabel(String.valueOf(item.get("label")));
            nav.setTargetAnchor(String.valueOf(item.get("targetAnchor")));
            nav.setSortOrder(idx++);
            nav.setVisible(item.get("visible") == null || Boolean.parseBoolean(String.valueOf(item.get("visible"))));
            saved.add(navRepo.save(nav));
        }
        auditLog.log("UPDATE_NAVIGATION", "navigation_items", null, "Updated navigation menu (" + saved.size() + " items)");
        return saved;
    }

    // 13-16 & 19. Settings (Theme, Animations, SEO, AI Settings, Website Settings)
    @GetMapping("/settings")
    public List<SiteSettingEntity> getSettings(@RequestParam(required = false) String category) {
        return category != null ? settingRepo.findByCategory(category) : settingRepo.findAll();
    }

    @PutMapping("/settings")
    public List<SiteSettingEntity> saveSettings(@RequestBody List<Map<String, String>> entries) {
        List<SiteSettingEntity> updated = new ArrayList<>();
        for (var entry : entries) {
            var key = entry.get("settingKey");
            if (key == null || key.isBlank()) continue;
            var s = settingRepo.findById(key).orElseGet(SiteSettingEntity::new);
            s.setSettingKey(key);
            s.setSettingValue(entry.getOrDefault("settingValue", ""));
            s.setCategory(entry.getOrDefault("category", "GENERAL"));
            s.setUpdatedAt(OffsetDateTime.now());
            updated.add(settingRepo.save(s));
        }
        auditLog.log("UPDATE_SETTINGS", "site_settings", null, "Updated " + updated.size() + " settings");
        return updated;
    }

    // 17. Admin Users & 18. Activity Logs
    @GetMapping("/users")
    public List<Map<String, Object>> getAdminUsers() {
        return adminUserRepo.findAll().stream().map(u -> Map.<String, Object>of(
            "id", u.getId(),
            "email", u.getEmail(),
            "displayName", u.getDisplayName(),
            "active", u.isActive()
        )).toList();
    }

    @GetMapping("/activity-logs")
    public List<ActivityLogEntity> getActivityLogs() {
        return activityLogRepo.findTop30ByOrderByCreatedAtDesc();
    }
}
