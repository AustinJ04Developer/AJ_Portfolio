import { ArrowRight, FileText, Github, Linkedin, Mail, ExternalLink } from 'lucide-react';
import { PROFILE_PLACEHOLDER } from '@/features/placeholderData';
import { EnergyButton } from '@/animations/EnergyButton';
import { LiveTypewriter } from '@/animations/LiveTypewriter';
import { useExperienceStore } from '@/store/useExperienceStore';
import { ProfilePlaceholder } from '@/types/portfolio';

export function CosmicLanding({ profile = PROFILE_PLACEHOLDER }: { profile?: ProfilePlaceholder }) {
  const triggerTransition = useExperienceStore((s) => s.triggerTransition);
  const setResumeDialogOpen = useExperienceStore((s) => s.setResumeDialogOpen);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const typingRoles = [
    profile.headline,
    '3D Web & Creative Technologist [Editable]',
    'Spring Boot & AI Platform Engineer [Editable]',
  ];

  const jumpTo = (id: string) => {
    triggerTransition(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    });
  };

  return (
    <section
      id="command-center"
      className="relative flex min-h-screen items-center overflow-hidden pt-20"
    >
      {/* Subtle cosmic grid overlay */}
      <div className="nexus-grid pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E07048]/35 bg-[#E07048]/12 px-3.5 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#E07048] shadow-[0_0_8px_#E07048]" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#F0906A]">
              {profile.tagline}
            </span>
          </div>

          <h1 className="font-display text-5xl font-bold tracking-tight text-[#F3EFE6] sm:text-7xl">
            {profile.displayName}
          </h1>

          <p className="font-cursive mt-1 text-2xl text-[#E07048] sm:text-3xl">
            Beyond Digital — Cosmic Engineering
          </p>

          <div className="mt-3 min-h-[2rem] text-lg font-medium text-[#D0E8FF] sm:text-xl">
            <LiveTypewriter phrases={typingRoles} />
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D6CFC4] sm:text-lg">
            {profile.shortBio}
          </p>

          {/* Primary Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <EnergyButton variant="primary" onClick={() => jumpTo('project-dimension')}>
              Explore Portfolio
              <ArrowRight className="h-4 w-4" />
            </EnergyButton>

            <EnergyButton variant="secondary" onClick={() => setResumeDialogOpen(true)}>
              <FileText className="h-4 w-4" />
              View Resume
            </EnergyButton>

            <EnergyButton variant="ghost" onClick={() => jumpTo('contact-portal')}>
              <Mail className="h-4 w-4" />
              Contact
            </EnergyButton>
          </div>

          {/* Social Links & Status */}
          <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#F3EFE6]/15 pt-6 text-sm text-[#A19B92]">
            <span className="font-mono text-xs text-[#A19B92]">
              {profile.availabilityStatus}
            </span>
            <div className="flex items-center gap-4">
              {profile.socials.map((social) => {
                const key = social.label.toLowerCase();
                const SocialIcon = key.includes('github')
                  ? Github
                  : key.includes('linkedin')
                    ? Linkedin
                    : key.includes('mail')
                      ? Mail
                      : ExternalLink;

                return (
                  <a
                    key={social.label}
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3EFE6]/12 bg-[#0E1018]/50 px-2.5 py-1.5 font-mono text-xs text-[#D0E8FF] transition hover:border-[#E07048]/50 hover:text-[#F0906A]"
                  >
                    <SocialIcon className="h-3.5 w-3.5 text-[#E07048]" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
