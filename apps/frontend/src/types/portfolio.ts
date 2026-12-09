export interface ProfilePlaceholder {
  displayName: string;
  headline: string;
  tagline: string;
  shortBio: string;
  locationPlaceholder: string;
  availabilityStatus: string;
  resumeUrlPlaceholder: string;
  socials: {
    label: string;
    url: string;
  }[];
}

export interface AboutData {
  photoPlaceholderLabel: string;
  biography: string;
  careerObjectives: string;
  interests: string[];
  journeySummary: string;
}

export interface TechNode {
  id: string;
  name: string;
  category: 'Languages' | 'Frontend' | 'Backend' | 'Database' | 'AI & ML' | 'Cloud';
  summary: string;
  energySignature: 'cyan' | 'violet' | 'magenta';
  proficiencyLabel?: string; // Optional owner-supplied label (never invented)
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  period: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  roleTitle: string;
  employmentType: string;
  period: string;
  responsibilities: string[];
  achievementsPlaceholder: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  fileTypeLabel: 'PDF' | 'Image';
  category: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  codename: string;
  category: string;
  shortDescription: string;
  problemStatement: string;
  proposedSolution: string;
  architectureOverview: string;
  keyFeatures: string[];
  outcomesPlaceholder: string;
  technologies: string[];
  featured: boolean;
  githubUrl: string;
  liveUrl: string;
}

export interface SeoMetadata {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogType: string;
}
