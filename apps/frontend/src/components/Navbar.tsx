import { useState } from 'react';
import { Activity, Menu, Sparkles, X, Zap } from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';

const NAV_ITEMS = [
  { id: 'command-center', label: 'Home' },
  { id: 'about-universe', label: 'About' },
  { id: 'technology-nexus', label: 'Skills' },
  { id: 'experience-education', label: 'Journey' },
  { id: 'project-dimension', label: 'Projects' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'contact-portal', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const toggleReducedMotion = useExperienceStore((s) => s.toggleReducedMotion);
  const energyLevel = useExperienceStore((s) => s.energyLevel);
  const triggerTransition = useExperienceStore((s) => s.triggerTransition);
  const setActiveSection = useExperienceStore((s) => s.setActiveSection);

  const navigateTo = (sectionId: string) => {
    setMobileOpen(false);
    setActiveSection(sectionId);
    triggerTransition(() => {
      const target = document.getElementById(sectionId);
      target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-2xl border border-[#F3EFE6]/15 bg-[#0E1018]/50 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl backdrop-saturate-150 sm:px-6">
        <button
          type="button"
          onClick={() => navigateTo('command-center')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#E07048]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E07048]/45 bg-[#E07048]/15 text-[#F0906A] shadow-[0_0_20px_-6px_rgba(224,112,72,0.55)]">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <span className="block font-display text-lg font-normal tracking-wide text-[#F3EFE6]">
              NEXUS
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#93C5FD]/80">
              Beyond Digital
            </span>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#D6CFC4] transition hover:bg-[#E07048]/15 hover:text-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-[#E07048]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Telemetry & Motion Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <div
            title="Core Synchronization Energy"
            className="flex items-center gap-1.5 rounded-lg border border-[#93C5FD]/25 bg-[#0E1018]/70 px-2.5 py-1.5 font-mono text-xs text-[#D0E8FF]"
          >
            <Zap className="h-3.5 w-3.5 text-[#E07048]" />
            <span>SYNC {energyLevel}%</span>
          </div>

          <button
            type="button"
            onClick={toggleReducedMotion}
            aria-pressed={reducedMotion}
            title="Toggle Reduced Motion"
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              reducedMotion
                ? 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200'
                : 'border-slate-700/80 bg-slate-900/60 text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}</span>
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="rounded-lg border border-slate-700/80 p-2 text-slate-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-6xl rounded-2xl border border-white/15 bg-[#0A1022]/75 px-4 py-4 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-2xl md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-200"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={toggleReducedMotion}
              className="mt-2 flex items-center justify-between rounded-lg border border-slate-700 px-3 py-2 font-mono text-xs text-slate-300"
            >
              <span>Reduced Motion Fallback</span>
              <span className="text-cyan-300">{reducedMotion ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
