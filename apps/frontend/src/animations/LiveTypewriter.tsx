import { useEffect, useState } from 'react';
import { useExperienceStore } from '@/store/useExperienceStore';

interface LiveTypewriterProps {
  phrases: string[];
  typingSpeedMs?: number;
  deletingSpeedMs?: number;
  pauseMs?: number;
  prefix?: string;
  className?: string;
}

/**
 * Live typing headline/role rotator with holographic cursor and automatic
 * reduced-motion fallback (renders the first phrase statically).
 */
export function LiveTypewriter({
  phrases,
  typingSpeedMs = 58,
  deletingSpeedMs = 32,
  pauseMs = 1900,
  prefix = '> ',
  className = '',
}: LiveTypewriterProps) {
  const reducedMotion = useExperienceStore((s) => s.reducedMotion);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayed, setDisplayed] = useState(phrases[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reducedMotion || phrases.length === 0) return;

    const currentPhrase = phrases[phraseIndex % phrases.length];

    const timeout = window.setTimeout(
      () => {
        if (!isDeleting) {
          const next = currentPhrase.slice(0, displayed.length + 1);
          setDisplayed(next);
          if (next === currentPhrase) {
            window.setTimeout(() => setIsDeleting(true), pauseMs);
          }
        } else {
          const next = currentPhrase.slice(0, Math.max(0, displayed.length - 1));
          setDisplayed(next);
          if (next.length === 0) {
            setIsDeleting(false);
            setPhraseIndex((prev) => (prev + 1) % phrases.length);
          }
        }
      },
      isDeleting ? deletingSpeedMs : typingSpeedMs
    );

    return () => window.clearTimeout(timeout);
  }, [displayed, isDeleting, phraseIndex, phrases, typingSpeedMs, deletingSpeedMs, pauseMs, reducedMotion]);

  const textToRender = reducedMotion ? (phrases[0] ?? '') : displayed;

  return (
    <span className={`inline-flex items-center font-mono ${className}`}>
      <span className="mr-1.5 text-[#E07048]">{prefix}</span>
      <span className="text-[#D0E8FF]">{textToRender}</span>
      {!reducedMotion && (
        <span
          aria-hidden="true"
          className="ml-1 inline-block h-[1.1em] w-[2px] animate-pulse bg-[#E07048] shadow-[0_0_8px_#E07048]"
        />
      )}
    </span>
  );
}
