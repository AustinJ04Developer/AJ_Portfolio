-- ============================================================================
-- NEXUS — Beyond Digital | V2 Seed Editable Placeholder Data
-- Strictly placeholder content; replace via Admin CMS.
-- ============================================================================

INSERT INTO roles (name, description) VALUES
  ('ROLE_SUPER_ADMIN', 'Full platform and security administration'),
  ('ROLE_EDITOR', 'Portfolio content and preview management')
ON CONFLICT (name) DO NOTHING;

INSERT INTO profile (
    display_name,
    headline,
    tagline,
    short_bio,
    location_label,
    availability_status,
    github_url,
    linkedin_url,
    status
) VALUES (
    '[YOUR NAME]',
    'Full-Stack Architect & Creative Technologist',
    'NEXUS // BEYOND DIGITAL',
    'Editable portfolio introduction placeholder. Configure your personal narrative, engineering philosophy, and career focus from the NEXUS Admin CMS.',
    '[City, Region — Editable]',
    'OPEN TO COLLABORATION // PLACEHOLDER',
    'https://github.com',
    'https://linkedin.com',
    'PUBLISHED'
);

INSERT INTO skill_categories (slug, name, sort_order) VALUES
  ('frontend', 'Frontend', 1),
  ('backend', 'Backend', 2),
  ('database', 'Database', 3),
  ('ai-ml', 'AI & ML', 4),
  ('cloud', 'Cloud', 5)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO skills (category_id, slug, name, summary, energy_signature, sort_order, status)
SELECT id, 'react-ts', 'React & TypeScript', 'Component architecture, strict type safety, and reactive UI state.', 'cyan', 1, 'PUBLISHED'
FROM skill_categories WHERE slug = 'frontend'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO skills (category_id, slug, name, summary, energy_signature, sort_order, status)
SELECT id, 'three-r3f', 'Three.js / R3F', 'Interactive 3D WebGL environments, custom GLSL shaders, and particle systems.', 'violet', 2, 'PUBLISHED'
FROM skill_categories WHERE slug = 'frontend'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO skills (category_id, slug, name, summary, energy_signature, sort_order, status)
SELECT id, 'spring-boot', 'Java 21 & Spring Boot', 'Enterprise REST APIs, Spring Security, JPA, and Flyway migrations.', 'cyan', 3, 'PUBLISHED'
FROM skill_categories WHERE slug = 'backend'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO skills (category_id, slug, name, summary, energy_signature, sort_order, status)
SELECT id, 'postgresql', 'PostgreSQL', 'Normalized relational schemas, indexing, and versioned content storage.', 'violet', 4, 'PUBLISHED'
FROM skill_categories WHERE slug = 'database'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO skills (category_id, slug, name, summary, energy_signature, sort_order, status)
SELECT id, 'fastapi-ai', 'Python & FastAPI', 'Async AI assistant endpoints and grounded portfolio retrieval.', 'magenta', 5, 'PUBLISHED'
FROM skill_categories WHERE slug = 'ai-ml'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO projects (
    slug, title, codename, category, short_description,
    problem_statement, proposed_solution, architecture_overview,
    outcomes, github_url, live_url, featured, sort_order, status
) VALUES (
    'nexus-core-platform',
    'Project Placeholder Alpha',
    'AWAKENING // 01',
    'Full-Stack Architecture',
    'Sample flagship project slot demonstrating Project Awakening, multi-stage reveal, and technology synchronization.',
    'Placeholder problem statement: Describe the core engineering or user experience challenge this system solved.',
    'Placeholder solution: Outline the architectural approach, key design trade-offs, and interactive mechanics.',
    'Modular frontend client connected to a Spring Boot source-of-truth API, PostgreSQL persistence, and an isolated AI service.',
    'Placeholder outcome: Add verified metrics, benchmarks, or deployment results once provided by the portfolio owner.',
    'https://github.com',
    '#command-center',
    TRUE,
    1,
    'PUBLISHED'
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO project_technologies (project_id, skill_id)
SELECT p.id, s.id
FROM projects p, skills s
WHERE p.slug = 'nexus-core-platform'
  AND s.slug IN ('react-ts', 'three-r3f', 'spring-boot', 'postgresql')
ON CONFLICT DO NOTHING;

INSERT INTO site_settings (setting_key, setting_value, category) VALUES
  ('experience.particleDensity', 'medium', 'EXPERIENCE'),
  ('experience.motionIntensity', 'full', 'EXPERIENCE'),
  ('experience.soundEnabled', 'false', 'SOUND'),
  ('seo.siteTitle', 'NEXUS — Beyond Digital', 'SEO')
ON CONFLICT (setting_key) DO NOTHING;
