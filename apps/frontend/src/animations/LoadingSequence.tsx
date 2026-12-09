import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Fast, non-blocking cosmic initialization sequence with an instant Skip Intro
 * button so visitors never wait through a forced loading screen.
 */
export function LoadingSequence() {
  const introCompleted = useExperienceStore((s) => s.introCompleted);
  const completeIntro = useExperienceStore((s) => s.completeIntro);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      completeIntro();
      return;
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          window.setTimeout(completeIntro, 180);
          return 100;
        }
        return prev + 25;
      });
    }, 160);

    return () => window.clearInterval(interval);
  }, [completeIntro, reducedMotion]);

  return (
    <AnimatePresence>
      {!introCompleted && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03050A] px-6"
        >
          <div className="w-full max-w-sm text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/10 text-cyan-300 shadow-[0_0_32px_rgba(34,211,238,0.3)]">
              <Sparkles className="h-6 w-6 animate-pulse" />
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-cyan-400">
              Initializing NEXUS Core
            </p>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-fuchsia-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs text-slate-400">
              <span>TELEMETRY SYNC</span>
              <span>{progress}%</span>
            </div>
            <button
              type="button"
              onClick={completeIntro}
              className="mt-6 rounded-lg border border-slate-700/80 px-4 py-1.5 font-mono text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              Skip Introduction →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
