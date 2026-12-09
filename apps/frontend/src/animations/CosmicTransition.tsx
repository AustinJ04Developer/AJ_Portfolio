import { AnimatePresence, motion } from 'framer-motion';
import { useExperienceStore } from '@/store/useExperienceStore';

/**
 * Cinematic dimensional warp overlay triggered when jumping between major
 * sections via the command bar or portal actions.
 */
export function CosmicTransition() {
  const transitionActive = useExperienceStore((s) => s.transitionActive);
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);

  if (reducedMotion) return null;

  return (
    <AnimatePresence>
      {transitionActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          <motion.div
            initial={{ scaleX: 0, opacity: 0.9 }}
            animate={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-center bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent"
          />
          <motion.div
            initial={{ scale: 0.7, opacity: 0.7 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0 m-auto h-64 w-64 rounded-full border border-cyan-300/40 shadow-[0_0_80px_rgba(34,211,238,0.45)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
