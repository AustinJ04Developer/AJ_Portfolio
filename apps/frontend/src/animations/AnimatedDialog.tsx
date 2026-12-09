import { ReactNode, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';
import { getMotionTransition } from './presets';

interface AnimatedDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

/**
 * Accessible holographic dialog with keyboard Escape handling, backdrop blur,
 * and reduced-motion safe transitions.
 */
export function AnimatedDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-4xl',
}: AnimatedDialogProps) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="nexus-dialog-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#03050A]/80 backdrop-blur-md"
          />

          {/* Holographic Dialog Frame */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={getMotionTransition('awakeningBurst', reducedMotion)}
            className={`relative z-10 max-h-[88vh] w-full overflow-y-auto rounded-2xl border border-cyan-400/35 bg-[#080D1A]/95 p-6 shadow-[0_0_60px_-15px_rgba(34,211,238,0.45)] sm:p-8 ${maxWidthClass}`}
          >
            <div className="nexus-scanline pointer-events-none absolute inset-0 opacity-30" />

            <div className="relative z-10 mb-6 flex items-start justify-between gap-4 border-b border-cyan-400/15 pb-4">
              <div>
                {subtitle && (
                  <p className="mb-1 font-mono text-xs uppercase tracking-[0.2em] text-cyan-400">
                    {subtitle}
                  </p>
                )}
                <h2
                  id="nexus-dialog-title"
                  className="font-display text-xl font-bold text-slate-50 sm:text-2xl"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-lg border border-slate-700/80 bg-slate-900/60 p-2 text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative z-10">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
