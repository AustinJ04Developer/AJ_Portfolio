import { Transition } from 'framer-motion';

export interface AnimationPresetSpec {
  id: string;
  purpose: string;
  trigger: 'mount' | 'scroll' | 'hover' | 'click';
  durationMs: number;
  easing: [number, number, number, number];
  reducedMotionFallback: string;
}

export const COSMIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ANIMATION_PRESETS: Record<string, AnimationPresetSpec> = {
  holographicReveal: {
    id: 'holographicReveal',
    purpose: 'Progressive holographic panel entrance with subtle vertical lift',
    trigger: 'scroll',
    durationMs: 550,
    easing: COSMIC_EASE,
    reducedMotionFallback: 'Immediate opacity=1 render with zero translation',
  },
  awakeningBurst: {
    id: 'awakeningBurst',
    purpose: 'Multi-stage energy expansion for featured Project Awakening dialog',
    trigger: 'click',
    durationMs: 650,
    easing: COSMIC_EASE,
    reducedMotionFallback: 'Instant modal display with static cyan border highlight',
  },
  dimensionalShift: {
    id: 'dimensionalShift',
    purpose: 'Brief light-streak transition when navigating between major sections',
    trigger: 'click',
    durationMs: 680,
    easing: COSMIC_EASE,
    reducedMotionFallback: 'Direct scroll jump without overlay sweep',
  },
};

export function getMotionTransition(
  presetKey: keyof typeof ANIMATION_PRESETS,
  reducedMotion: boolean
): Transition {
  const spec = ANIMATION_PRESETS[presetKey];
  if (reducedMotion) {
    return { duration: 0 };
  }
  return {
    duration: spec.durationMs / 1000,
    ease: spec.easing,
  };
}
