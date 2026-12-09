import { useSecretAdminShortcut } from '@/hooks/useSecretAdminShortcut';
import { useSeoMetadata } from '@/hooks/useSeoMetadata';
import { usePublicPortfolio } from '@/hooks/usePublicPortfolio';
import { useExperienceStore } from '@/store/useExperienceStore';
import { LoadingSequence } from '@/animations/LoadingSequence';
import { Navbar } from '@/components/Navbar';
import { ResumePreviewDialog } from '@/components/ResumePreviewDialog';
import { AiAssistantDrawer } from '@/components/AiAssistantDrawer';
import { CosmicLanding } from '@/sections/CosmicLanding';
import { AboutUniverse } from '@/sections/AboutUniverse';
import { TechnologyNexusPreview } from '@/sections/TechnologyNexusPreview';
import { ExperienceEducationSection } from '@/sections/ExperienceEducationSection';
import { ProjectDimensionPreview } from '@/sections/ProjectDimensionPreview';
import { CertificationsSection } from '@/sections/CertificationsSection';
import { ContactPortalPreview } from '@/sections/ContactPortalPreview';

export function PublicPortfolioPage() {
  useSecretAdminShortcut();
  const portfolio = usePublicPortfolio();
  useSeoMetadata(portfolio.seo);

  const resumeDialogOpen = useExperienceStore((s) => s.resumeDialogOpen);
  const setResumeDialogOpen = useExperienceStore((s) => s.setResumeDialogOpen);

  return (
    <>
      <LoadingSequence />
      <Navbar />

      <main className="relative z-20">
        <CosmicLanding profile={portfolio.profile} />
        <AboutUniverse profile={portfolio.profile} about={portfolio.about} />
        <TechnologyNexusPreview skills={portfolio.skills} />
        <ExperienceEducationSection
          education={portfolio.education}
          experience={portfolio.experience}
        />
        <ProjectDimensionPreview projects={portfolio.projects} skills={portfolio.skills} />
        <CertificationsSection certifications={portfolio.certifications} />
        <ContactPortalPreview />
      </main>

      <footer className="relative z-10 border-t border-cyan-400/15 bg-[#03050A]/80 py-8 text-center font-mono text-xs text-slate-500 backdrop-blur-md">
        NEXUS — Beyond Digital // Public Portfolio
      </footer>

      <ResumePreviewDialog
        open={resumeDialogOpen}
        onClose={() => setResumeDialogOpen(false)}
        profile={portfolio.profile}
        resumeUrl={portfolio.activeResumeUrl}
        resumeTitle={portfolio.activeResumeTitle}
      />

      <AiAssistantDrawer />
    </>
  );
}
