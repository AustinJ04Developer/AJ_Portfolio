import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, GitBranch, Layers, Sparkles } from 'lucide-react';
import { PROJECTS_PLACEHOLDER, TECH_NODES_PLACEHOLDER } from '@/features/placeholderData';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { EnergyButton } from '@/animations/EnergyButton';
import { AnimatedDialog } from '@/animations/AnimatedDialog';
import { useExperienceStore } from '@/store/useExperienceStore';
import { PortfolioProject, TechNode } from '@/types/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function ProjectDimensionPreview({
  projects = PROJECTS_PLACEHOLDER,
  skills = TECH_NODES_PLACEHOLDER,
}: {
  projects?: PortfolioProject[];
  skills?: TechNode[];
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const selectedTechId = useExperienceStore((s) => s.selectedTechId);
  const selectTech = useExperienceStore((s) => s.selectTech);
  const awakenedProjectId = useExperienceStore((s) => s.awakenedProjectId);
  const awakenProject = useExperienceStore((s) => s.awakenProject);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const awakenedProject = projects.find((p) => p.id === awakenedProjectId) ?? null;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.nexus-project-card', {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const getTechName = (id: string) =>
    skills.find((t) => t.id === id)?.name ?? id;

  return (
    <section ref={sectionRef} id="project-dimension" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
              03 // Project Dimension
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
              Project Awakening Showcase
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Activate any project card to trigger Project Awakening—a multi-stage holographic case
              study reveal.
            </p>
          </div>

          {selectedTechId && (
            <button
              type="button"
              onClick={() => selectTech(null)}
              className="self-start rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs text-cyan-200 transition hover:bg-cyan-500/20"
            >
              Clear Sync Filter ({getTechName(selectedTechId)}) ×
            </button>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {projects.map((project) => {
            const isSynced = selectedTechId
              ? project.technologies.includes(selectedTechId)
              : false;
            const dimmed = Boolean(selectedTechId && !isSynced);

            return (
              <div
                key={project.id}
                className={`nexus-project-card transition-opacity duration-300 ${
                  dimmed ? 'opacity-45' : 'opacity-100'
                }`}
              >
                <HolographicPanel
                  active={isSynced || project.featured}
                  accent={project.featured ? 'violet' : 'cyan'}
                  className="flex h-full flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-400">
                        {project.codename}
                      </span>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-violet-200">
                          <Sparkles className="h-3 w-3" />
                          Featured
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-slate-50">
                      {project.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-slate-400">{project.category}</p>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300">
                      {project.shortDescription}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((techId) => (
                        <span
                          key={techId}
                          className={`rounded-md border px-2.5 py-1 font-mono text-[11px] ${
                            selectedTechId === techId
                              ? 'border-cyan-300/70 bg-cyan-400/20 text-cyan-100'
                              : 'border-slate-700/80 bg-slate-900/70 text-slate-300'
                          }`}
                        >
                          {getTechName(techId)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 border-t border-cyan-400/15 pt-4">
                    <EnergyButton
                      variant="primary"
                      className="w-full"
                      onClick={() => awakenProject(project.id)}
                    >
                      <Sparkles className="h-4 w-4" />
                      Awaken Project
                    </EnergyButton>
                  </div>
                </HolographicPanel>
              </div>
            );
          })}
        </div>
      </div>

      {/* Project Awakening Holographic Dialog */}
      <AnimatedDialog
        open={Boolean(awakenedProject)}
        onClose={() => awakenProject(null)}
        title={awakenedProject?.title ?? ''}
        subtitle={awakenedProject ? `${awakenedProject.codename} // PROJECT AWAKENING` : undefined}
      >
        {awakenedProject && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-cyan-400/20 bg-slate-900/60 p-4">
                <h4 className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                  Problem Statement
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {awakenedProject.problemStatement}
                </p>
              </div>
              <div className="rounded-xl border border-violet-400/25 bg-slate-900/60 p-4">
                <h4 className="font-mono text-xs uppercase tracking-wider text-violet-300">
                  Proposed Solution
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {awakenedProject.proposedSolution}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-cyan-400/20 bg-slate-900/60 p-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                <Layers className="h-4 w-4" />
                Architecture Overview
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {awakenedProject.architectureOverview}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Key Capabilities
              </h4>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {awakenedProject.keyFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2.5 text-xs text-slate-200"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cyan-400/15 pt-4">
              <p className="text-xs text-slate-400">{awakenedProject.outcomesPlaceholder}</p>
              <div className="flex items-center gap-3">
                <a
                  href={awakenedProject.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-mono text-xs text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  Repository
                </a>
                <a
                  href={awakenedProject.liveUrl}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs text-cyan-100 transition hover:bg-cyan-500/25"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live View
                </a>
              </div>
            </div>
          </div>
        )}
      </AnimatedDialog>
    </section>
  );
}
