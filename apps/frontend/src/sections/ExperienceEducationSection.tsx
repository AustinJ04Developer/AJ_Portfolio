import { useState } from 'react';
import { Briefcase, ChevronDown, ChevronUp, GraduationCap } from 'lucide-react';
import { EDUCATION_PLACEHOLDER, EXPERIENCE_PLACEHOLDER } from '@/features/placeholderData';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { EducationItem, ExperienceItem } from '@/types/portfolio';

export function ExperienceEducationSection({
  education = EDUCATION_PLACEHOLDER,
  experience = EXPERIENCE_PLACEHOLDER,
}: {
  education?: EducationItem[];
  experience?: ExperienceItem[];
}) {
  const [expandedId, setExpandedId] = useState<string | null>('exp-1');

  const toggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="experience-education" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
            03 // Experience &amp; Education
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
            Academic &amp; Professional Timeline
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Experience & Internships */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-cyan-300">
              <Briefcase className="h-4 w-4" />
              Experience &amp; Internships
            </h3>

            {experience.map((exp) => {
              const isOpen = expandedId === exp.id;
              return (
                <HolographicPanel key={exp.id} active={isOpen} className="p-5">
                  <button
                    type="button"
                    onClick={() => toggle(exp.id)}
                    className="flex w-full items-start justify-between gap-4 text-left"
                  >
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                        {exp.employmentType} · {exp.period}
                      </span>
                      <h4 className="mt-1 font-display text-lg font-semibold text-slate-100">
                        {exp.roleTitle}
                      </h4>
                      <p className="text-sm text-slate-300">{exp.organization}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-cyan-300" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm text-slate-300">
                      <ul className="list-disc space-y-1.5 pl-4">
                        {exp.responsibilities.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <p className="rounded-lg border border-white/10 bg-slate-950/50 p-3 text-xs text-slate-400">
                        {exp.achievementsPlaceholder}
                      </p>
                    </div>
                  )}
                </HolographicPanel>
              );
            })}
          </div>

          {/* Education */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet-300">
              <GraduationCap className="h-4 w-4" />
              Education
            </h3>

            {education.map((edu) => {
              const isOpen = expandedId === edu.id;
              return (
                <HolographicPanel key={edu.id} active={isOpen} accent="violet" className="p-5">
                  <button
                    type="button"
                    onClick={() => toggle(edu.id)}
                    className="flex w-full items-start justify-between gap-4 text-left"
                  >
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-violet-300">
                        {edu.period}
                      </span>
                      <h4 className="mt-1 font-display text-lg font-semibold text-slate-100">
                        {edu.degree} — {edu.fieldOfStudy}
                      </h4>
                      <p className="text-sm text-slate-300">{edu.institution}</p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-violet-300" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-300">
                      {edu.description}
                    </p>
                  )}
                </HolographicPanel>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
