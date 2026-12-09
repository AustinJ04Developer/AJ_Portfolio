import { useState } from 'react';
import { Cpu, Link2 } from 'lucide-react';
import { TECH_NODES_PLACEHOLDER } from '@/features/placeholderData';
import { HolographicPanel } from '@/animations/HolographicPanel';
import { useExperienceStore } from '@/store/useExperienceStore';
import { TechNode } from '@/types/portfolio';

const CATEGORIES: Array<'All' | TechNode['category']> = [
  'All',
  'Frontend',
  'Backend',
  'Database',
  'AI & ML',
  'Cloud',
];

export function TechnologyNexusPreview({ skills = TECH_NODES_PLACEHOLDER }: { skills?: TechNode[] }) {
  const [activeCategory, setActiveCategory] = useState<'All' | TechNode['category']>('All');
  const selectedTechId = useExperienceStore((s) => s.selectedTechId);
  const selectTech = useExperienceStore((s) => s.selectTech);

  const visibleNodes =
    activeCategory === 'All'
      ? skills
      : skills.filter((node) => node.category === activeCategory);

  return (
    <section id="technology-nexus" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-cyan-400">
              02 // Technology Nexus
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
              Bond-Synchronized Capability Matrix
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Select any technology node to synchronize and highlight connected projects in the
              Project Dimension below.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                  activeCategory === category
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleNodes.map((node) => {
            const isSelected = selectedTechId === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => selectTech(node.id)}
                className="text-left focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <HolographicPanel
                  active={isSelected}
                  accent={node.energySignature}
                  className="h-full p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                          isSelected
                            ? 'border-cyan-300/60 bg-cyan-400/20 text-cyan-200'
                            : 'border-slate-700/80 bg-slate-900/80 text-cyan-400'
                        }`}
                      >
                        <Cpu className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          {node.category}
                        </span>
                        <h3 className="font-display text-lg font-semibold text-slate-100">
                          {node.name}
                        </h3>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-200">
                        <Link2 className="h-3 w-3" />
                        Synced
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{node.summary}</p>
                </HolographicPanel>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
