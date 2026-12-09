import { ButtonHTMLAttributes, ReactNode } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

interface EnergyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
}

/**
 * Interactive cosmic action button with controlled energy aura and
 * reduced-motion safe hover feedback.
 */
export function EnergyButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}: EnergyButtonProps) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  const variantClasses = {
    primary:
      'border-[#E07048]/60 bg-[#E07048]/18 text-[#F3EFE6] hover:bg-[#E07048]/30 hover:border-[#F0906A] shadow-[0_0_24px_-8px_rgba(224,112,72,0.55)]',
    secondary:
      'border-[#93C5FD]/45 bg-[#93C5FD]/14 text-[#D0E8FF] hover:bg-[#93C5FD]/25 hover:border-[#D0E8FF]',
    ghost:
      'border-[#F3EFE6]/18 bg-[#0E1018]/60 text-[#F3EFE6]/85 hover:border-[#E07048]/50 hover:text-[#F3EFE6]',
  }[variant];

  return (
    <button
      {...props}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-5 py-2.5 text-sm font-medium tracking-wide transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-50 ${
        reducedMotion ? '' : 'active:scale-[0.98]'
      } ${variantClasses} ${className}`}
    >
      {!reducedMotion && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
