import { Compass, Sparkles, User } from 'lucide-react';
import { ABOUT_PLACEHOLDER, PROFILE_PLACEHOLDER } from '@/features/placeholderData';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { AboutData, ProfilePlaceholder } from '@/types/portfolio';

export function AboutUniverse({
  profile = PROFILE_PLACEHOLDER,
  about = ABOUT_PLACEHOLDER,
}: {
  profile?: ProfilePlaceholder;
  about?: AboutData;
}) {
  return (
    <section id="about-universe" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            01 // About &amp; Profile Universe
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            Identity &amp; Engineering Narrative
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          {/* Profile Photo Placeholder */}
          <HolographicPanel className="flex flex-col items-center justify-center p-6 text-center">
            <div className="flex h-44 w-44 items-center justify-center rounded-2xl border border-cyan-400/30 bg-slate-900/60 text-cyan-300/80 shadow-[0_0_32px_-12px_rgba(34,211,238,0.45)]">
              <User className="h-16 w-16" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-slate-100">
              {profile.displayName}
            </p>
            <p className="mt-1 font-mono text-xs text-cyan-300/90">
              {profile.locationPlaceholder}
            </p>
            <p className="mt-3 rounded-lg border border-white/10 bg-slate-950/50 px-3 py-1.5 font-mono text-[11px] text-slate-400">
              {about.photoPlaceholderLabel}
            </p>
          </HolographicPanel>

          {/* Biography, Objectives & Interests */}
          <HolographicPanel className="space-y-6 p-6 sm:p-8">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-cyan-400">
                Biography
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                {about.biography}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-300">
                  <Compass className="h-4 w-4" />
                  Career Objectives
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {about.careerObjectives}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-4 w-4" />
                  Professional Journey
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {about.journeySummary}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Focus &amp; Interests
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {about.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 font-mono text-xs text-cyan-100"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </HolographicPanel>
        </div>
      </div>
    </section>
  );
}
