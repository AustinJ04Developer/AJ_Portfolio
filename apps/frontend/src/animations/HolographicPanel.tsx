import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useExperienceStore } from '@/store/useExperienceStore';
import { getMotionTransition } from './presets';

interface HolographicPanelProps {
  children: ReactNode;
  className?: string;
  active?: boolean;
  accent?: 'cyan' | 'violet' | 'magenta';
}

const ACCENT_RING: Record<NonNullable<HolographicPanelProps['accent']>, string> = {
  cyan: 'border-[#E07048]/45 shadow-[0_12px_40px_-10px_rgba(224,112,72,0.35),inset_0_1px_0_rgba(255,255,255,0.16)]',
  violet: 'border-[#93C5FD]/45 shadow-[0_12px_40px_-10px_rgba(147,197,253,0.35),inset_0_1px_0_rgba(255,255,255,0.16)]',
  magenta: 'border-[#F0906A]/45 shadow-[0_12px_40px_-10px_rgba(240,144,106,0.35),inset_0_1px_0_rgba(255,255,255,0.16)]',
};

/**
 * Reusable frosted-glass holographic container with subtle corner reticles,
 * scanline overlay, and Bond-Synchronized active highlight.
 */
export function HolographicPanel({
  children,
  className = '',
  active = false,
  accent = 'cyan',
}: HolographicPanelProps) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={getMotionTransition('holographicReveal', reducedMotion)}
      className={`relative overflow-hidden rounded-2xl border bg-[#0E1018]/42 backdrop-blur-2xl backdrop-saturate-150 transition-all duration-300 ${
        active
          ? ACCENT_RING[accent]
          : 'border-[#F3EFE6]/14 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] hover:border-[#E07048]/40 hover:bg-[#141724]/52'
      } ${className}`}
    >
      {/* Subtle holographic scanline layer */}
      <div className="nexus-scanline pointer-events-none absolute inset-0 opacity-35" />

      {/* Top inner highlight */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3EFE6]/25 to-transparent" />

      {/* Corner reticles */}
      <span className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-[#E07048]/55" />
      <span className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-[#E07048]/55" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#E07048]/55" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#E07048]/55" />

      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
