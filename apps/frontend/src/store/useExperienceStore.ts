import { create } from 'zustand';

interface ExperienceState {
  reducedMotion: boolean;
  introCompleted: boolean;
  activeSection: string;
  selectedTechId: string | null;
  awakenedProjectId: string | null;
  resumeDialogOpen: boolean;
  transitionActive: boolean;
  energyLevel: number;
  setReducedMotion: (value: boolean) => void;
  toggleReducedMotion: () => void;
  completeIntro: () => void;
  setActiveSection: (section: string) => void;
  selectTech: (techId: string | null) => void;
  awakenProject: (projectId: string | null) => void;
  setResumeDialogOpen: (open: boolean) => void;
  triggerTransition: (callback?: () => void) => void;
}

export const useExperienceStore = create<ExperienceState>((set, get) => ({
  reducedMotion: false,
  introCompleted: false,
  activeSection: 'command-center',
  selectedTechId: null,
  awakenedProjectId: null,
  resumeDialogOpen: false,
  transitionActive: false,
  energyLevel: 42,

  setReducedMotion: (value) => set({ reducedMotion: value }),
  toggleReducedMotion: () => set((s) => ({ reducedMotion: !s.reducedMotion })),
  completeIntro: () => set({ introCompleted: true }),
  setActiveSection: (section) => set({ activeSection: section }),

  selectTech: (techId) =>
    set((s) => ({
      selectedTechId: s.selectedTechId === techId ? null : techId,
      energyLevel: techId ? Math.min(100, s.energyLevel + 18) : 42,
    })),

  awakenProject: (projectId) =>
    set({
      awakenedProjectId: projectId,
      energyLevel: projectId ? 100 : 56,
    }),

  setResumeDialogOpen: (open) => set({ resumeDialogOpen: open }),

  triggerTransition: (callback) => {
    const { reducedMotion } = get();
    if (reducedMotion) {
      callback?.();
      return;
    }
    set({ transitionActive: true });
    window.setTimeout(() => {
      callback?.();
    }, 260);
    window.setTimeout(() => {
      set({ transitionActive: false });
    }, 680);
  },
}));
