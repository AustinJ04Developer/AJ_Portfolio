import {
  AboutData,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProfilePlaceholder,
  SeoMetadata,
  TechNode,
} from '@/types/portfolio';

/**
 * Editable placeholder dataset for the public portfolio modules.
 * Will be hydrated by Spring Boot CMS APIs; no personal identity or
 * fabricated achievements are assumed.
 */
export const PROFILE_PLACEHOLDER: ProfilePlaceholder = {
  displayName: '[YOUR NAME]',
  headline: 'Full-Stack Architect & Creative Technologist',
  tagline: 'NEXUS // BEYOND DIGITAL',
  shortBio:
    'Editable portfolio introduction placeholder. Configure your personal narrative, engineering philosophy, and career focus from the NEXUS Admin CMS.',
  locationPlaceholder: '[City, Region — Editable]',
  availabilityStatus: 'OPEN TO COLLABORATION // PLACEHOLDER',
  resumeUrlPlaceholder: '#resume-preview',
  socials: [
    { label: 'GitHub', url: 'https://github.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
    { label: 'Email', url: '#contact-portal' },
  ],
};

export const ABOUT_PLACEHOLDER: AboutData = {
  photoPlaceholderLabel: 'Profile Portrait Slot (Upload via Media Library)',
  biography:
    'Editable biography placeholder. Share your background, engineering curiosity, and how you approach building resilient software systems.',
  careerObjectives:
    'Editable career objective placeholder. Highlight the types of teams, architectures, and problems you want to work on next.',
  interests: [
    'System Architecture [Editable]',
    '3D Web Experiences [Editable]',
    'Applied AI Systems [Editable]',
  ],
  journeySummary:
    'Editable professional journey summary. Replace with your own timeline milestones from the Admin CMS.',
};

export const TECH_NODES_PLACEHOLDER: TechNode[] = [
  {
    id: 'react-ts',
    name: 'React & TypeScript',
    category: 'Frontend',
    summary: 'Component architecture, strict type safety, and reactive UI state.',
    energySignature: 'cyan',
    proficiencyLabel: 'Owner-Defined Slot',
  },
  {
    id: 'three-r3f',
    name: 'Three.js / R3F',
    category: 'Frontend',
    summary: 'Interactive 3D WebGL environments, shaders, and particle systems.',
    energySignature: 'violet',
    proficiencyLabel: 'Owner-Defined Slot',
  },
  {
    id: 'spring-boot',
    name: 'Java 21 & Spring Boot',
    category: 'Backend',
    summary: 'Enterprise REST APIs, Spring Security, JPA, and Flyway migrations.',
    energySignature: 'cyan',
    proficiencyLabel: 'Owner-Defined Slot',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Database',
    summary: 'Normalized relational schemas, indexing, and versioned content storage.',
    energySignature: 'violet',
    proficiencyLabel: 'Owner-Defined Slot',
  },
  {
    id: 'fastapi-ai',
    name: 'Python & FastAPI',
    category: 'AI & ML',
    summary: 'Async AI assistant endpoints and grounded portfolio retrieval.',
    energySignature: 'magenta',
    proficiencyLabel: 'Owner-Defined Slot',
  },
  {
    id: 'docker-cloud',
    name: 'Docker & Cloud',
    category: 'Cloud',
    summary: 'Containerized multi-service orchestration and S3-compatible storage.',
    energySignature: 'cyan',
    proficiencyLabel: 'Owner-Defined Slot',
  },
];

export const EDUCATION_PLACEHOLDER: EducationItem[] = [
  {
    id: 'edu-1',
    institution: '[University / Institution Name — Editable]',
    degree: '[Degree Title — e.g. B.S. / M.S.]',
    fieldOfStudy: '[Field of Study — Editable]',
    period: '[Start Year – End Year]',
    description:
      'Editable academic overview placeholder. Add coursework, thesis focus, or academic honors via the Education CMS module.',
  },
];

export const EXPERIENCE_PLACEHOLDER: ExperienceItem[] = [
  {
    id: 'exp-1',
    organization: '[Organization / Company — Editable]',
    roleTitle: '[Role / Internship Title — Editable]',
    employmentType: 'Full-Time / Internship [Editable]',
    period: '[Start Date – End Date]',
    responsibilities: [
      'Editable responsibility slot 01 — Replace via Experience CMS',
      'Editable responsibility slot 02 — Technical exposure & collaboration',
    ],
    achievementsPlaceholder:
      'Editable achievement placeholder — Add verified impact or outcomes once provided.',
  },
];

export const CERTIFICATIONS_PLACEHOLDER: CertificationItem[] = [
  {
    id: 'cert-1',
    title: '[Certification Title — Editable]',
    issuingOrganization: '[Issuing Organization — Editable]',
    issueDate: '[Issue Date]',
    credentialId: 'CRED-PLACEHOLDER-001',
    verificationUrl: 'https://example.com',
    fileTypeLabel: 'PDF',
    category: 'Cloud & Architecture [Editable]',
  },
  {
    id: 'cert-2',
    title: '[Achievement / Credential — Editable]',
    issuingOrganization: '[Issuing Body — Editable]',
    issueDate: '[Issue Date]',
    credentialId: 'CRED-PLACEHOLDER-002',
    verificationUrl: 'https://example.com',
    fileTypeLabel: 'Image',
    category: 'Backend & Security [Editable]',
  },
];

export const PROJECTS_PLACEHOLDER: PortfolioProject[] = [
  {
    id: 'nexus-core-platform',
    title: 'Project Placeholder Alpha',
    codename: 'AWAKENING // 01',
    category: 'Full-Stack Architecture',
    shortDescription:
      'Sample flagship project slot demonstrating Project Awakening, multi-stage reveal, and technology synchronization.',
    problemStatement:
      'Placeholder problem statement: Describe the core engineering or user experience challenge this system solved.',
    proposedSolution:
      'Placeholder solution: Outline the architectural approach, key design trade-offs, and interactive mechanics.',
    architectureOverview:
      'Modular frontend client connected to a Spring Boot source-of-truth API, PostgreSQL persistence, and an isolated AI service.',
    keyFeatures: [
      'Editable feature slot 01 — Replace via Admin CMS',
      'Editable feature slot 02 — Real-time synchronization',
      'Editable feature slot 03 — Accessible holographic UI',
    ],
    outcomesPlaceholder:
      'Placeholder outcome: Add verified metrics, benchmarks, or deployment results once provided by the portfolio owner.',
    technologies: ['react-ts', 'three-r3f', 'spring-boot', 'postgresql'],
    featured: true,
    githubUrl: 'https://github.com',
    liveUrl: '#command-center',
  },
  {
    id: 'astral-telemetry-engine',
    title: 'Project Placeholder Beta',
    codename: 'SYNC // 02',
    category: 'AI & Data Systems',
    shortDescription:
      'Sample intelligent service slot showcasing grounded retrieval, clean API contracts, and responsive telemetry.',
    problemStatement:
      'Placeholder problem statement: Explain how unstructured domain data was made searchable and reliable.',
    proposedSolution:
      'Placeholder solution: FastAPI service consuming authorized backend endpoints with strict schema validation.',
    architectureOverview:
      'Stateless Python FastAPI microservice communicating with Spring Boot over documented JSON contracts.',
    keyFeatures: [
      'Schema-validated request/response pipeline',
      'Configurable AI provider abstraction',
      'Zero-hallucination grounded context boundaries',
    ],
    outcomesPlaceholder:
      'Placeholder outcome: Replace with actual project impact and user feedback.',
    technologies: ['fastapi-ai', 'spring-boot', 'docker-cloud'],
    featured: true,
    githubUrl: 'https://github.com',
    liveUrl: '#technology-nexus',
  },
  {
    id: 'orbital-design-system',
    title: 'Project Placeholder Gamma',
    codename: 'GRID // 03',
    category: 'Interactive 3D & UI',
    shortDescription:
      'Sample creative engineering slot highlighting reduced-motion fallbacks, WebGL resilience, and modular UI primitives.',
    problemStatement:
      'Placeholder problem statement: Delivering rich 3D visual storytelling without sacrificing laptop or mobile usability.',
    proposedSolution:
      'Placeholder solution: Lazy-loaded R3F scenes, adaptive particle counts, and automatic CSS cosmic fallbacks.',
    architectureOverview:
      'Design-token-driven React component library paired with GSAP ScrollTrigger choreography.',
    keyFeatures: [
      'Automatic prefers-reduced-motion compliance',
      'Hardware-aware WebGL capability detection',
      'Keyboard-accessible holographic dialogs',
    ],
    outcomesPlaceholder:
      'Placeholder outcome: Insert verified Lighthouse or usability results here.',
    technologies: ['react-ts', 'three-r3f', 'docker-cloud'],
    featured: false,
    githubUrl: 'https://github.com',
    liveUrl: '#project-dimension',
  },
];

export const SEO_PLACEHOLDER: SeoMetadata = {
  title: 'NEXUS — Beyond Digital | Cosmic Technology Portfolio',
  description:
    'Interactive cosmic technology portfolio and intelligent CMS platform.',
  ogTitle: 'NEXUS — Beyond Digital',
  ogDescription:
    'Explore projects, skills, credentials, and an AI-powered portfolio assistant.',
  ogType: 'website',
};
