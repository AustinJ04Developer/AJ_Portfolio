import { useEffect, useState } from 'react';
import {
  ABOUT_PLACEHOLDER,
  CERTIFICATIONS_PLACEHOLDER,
  EDUCATION_PLACEHOLDER,
  EXPERIENCE_PLACEHOLDER,
  PROFILE_PLACEHOLDER,
  PROJECTS_PLACEHOLDER,
  SEO_PLACEHOLDER,
  TECH_NODES_PLACEHOLDER,
} from '@/features/placeholderData';
import { apiRequest } from '@/services/api';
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

export interface PublicPortfolioBundle {
  profile: ProfilePlaceholder;
  about: AboutData;
  skills: TechNode[];
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: PortfolioProject[];
  certifications: CertificationItem[];
  seo: SeoMetadata;
  activeResumeUrl: string | null;
  activeResumeTitle: string | null;
}

const INITIAL_BUNDLE: PublicPortfolioBundle = {
  profile: PROFILE_PLACEHOLDER,
  about: ABOUT_PLACEHOLDER,
  skills: TECH_NODES_PLACEHOLDER,
  education: EDUCATION_PLACEHOLDER,
  experience: EXPERIENCE_PLACEHOLDER,
  projects: PROJECTS_PLACEHOLDER,
  certifications: CERTIFICATIONS_PLACEHOLDER,
  seo: SEO_PLACEHOLDER,
  activeResumeUrl: null,
  activeResumeTitle: null,
};

export function usePublicPortfolio(): PublicPortfolioBundle {
  const [bundle, setBundle] = useState<PublicPortfolioBundle>(INITIAL_BUNDLE);

  useEffect(() => {
    apiRequest<{
      profile?: Partial<ProfilePlaceholder> & { githubUrl?: string; linkedinUrl?: string };
      about?: { sectionKey: string; content: string }[];
      skills?: TechNode[];
      education?: { id: string; institution: string; degree: string; fieldOfStudy?: string; description?: string }[];
      experience?: { id: string; organization: string; roleTitle: string; employmentType?: string; responsibilities?: string; achievements?: string }[];
      projects?: PortfolioProject[];
      certifications?: { id: string; title: string; issuingOrganization: string; issueDate?: string; credentialId?: string; verificationUrl?: string; category?: string }[];
      settings?: Record<string, string>;
      activeResume?: { title: string; downloadUrl: string } | null;
    }>('/public/portfolio')
      .then((data) => {
        setBundle((prev) => {
          const aboutMap = Object.fromEntries((data.about ?? []).map((a) => [a.sectionKey, a.content]));
          const settings = data.settings ?? {};

          return {
            profile: data.profile && data.profile.displayName
              ? {
                  ...prev.profile,
                  ...data.profile,
                  socials: [
                    { label: 'GitHub', url: data.profile.githubUrl || 'https://github.com' },
                    { label: 'LinkedIn', url: data.profile.linkedinUrl || 'https://linkedin.com' },
                    { label: 'Email', url: '#contact-portal' },
                  ],
                }
              : prev.profile,
            about: {
              ...prev.about,
              biography: aboutMap.biography || prev.about.biography,
              careerObjectives: aboutMap.careerObjectives || prev.about.careerObjectives,
              journeySummary: aboutMap.journeySummary || prev.about.journeySummary,
            },
            skills: data.skills && data.skills.length > 0 ? data.skills : prev.skills,
            education:
              data.education && data.education.length > 0
                ? data.education.map((e) => ({
                    id: e.id,
                    institution: e.institution,
                    degree: e.degree,
                    fieldOfStudy: e.fieldOfStudy || '',
                    period: 'Academic Record',
                    description: e.description || '',
                  }))
                : prev.education,
            experience:
              data.experience && data.experience.length > 0
                ? data.experience.map((ex) => ({
                    id: ex.id,
                    organization: ex.organization,
                    roleTitle: ex.roleTitle,
                    employmentType: ex.employmentType || 'Role',
                    period: 'Experience Record',
                    responsibilities: ex.responsibilities ? ex.responsibilities.split('\n') : [],
                    achievementsPlaceholder: ex.achievements || '',
                  }))
                : prev.experience,
            projects: data.projects && data.projects.length > 0 ? data.projects : prev.projects,
            certifications:
              data.certifications && data.certifications.length > 0
                ? data.certifications.map((c) => ({
                    id: c.id,
                    title: c.title,
                    issuingOrganization: c.issuingOrganization,
                    issueDate: c.issueDate || '',
                    credentialId: c.credentialId || '',
                    verificationUrl: c.verificationUrl || '#',
                    fileTypeLabel: 'PDF',
                    category: c.category || 'Credential',
                  }))
                : prev.certifications,
            seo: {
              title: settings['seo.siteTitle'] || prev.seo.title,
              description: settings['seo.metaDescription'] || prev.seo.description,
              ogTitle: settings['seo.ogTitle'] || prev.seo.ogTitle,
              ogDescription: settings['seo.ogDescription'] || prev.seo.ogDescription,
              ogType: 'website',
            },
            activeResumeUrl: data.activeResume?.downloadUrl ?? null,
            activeResumeTitle: data.activeResume?.title ?? null,
          };
        });
      })
      .catch(() => {
        // Backend offline: gracefully keep editable placeholders
      });
  }, []);

  return bundle;
}
