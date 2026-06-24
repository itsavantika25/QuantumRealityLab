export type LearningMode = "beginner" | "advanced" | "research";

export type ExperimentId =
  | "superposition"
  | "collapse"
  | "mzi"
  | "doubleslit"
  | "entanglement"
  | "bell";

export interface LabState {
  experiment: ExperimentId;
  learningMode: LearningMode;
  mathPanelOpen: boolean;
  assistantOpen: boolean;
  colorblindMode: boolean;
  textScale: number;
  reducedMotion: boolean;
  setExperiment: (id: ExperimentId) => void;
  setLearningMode: (mode: LearningMode) => void;
  toggleMathPanel: () => void;
  toggleAssistant: () => void;
  setColorblindMode: (v: boolean) => void;
  setTextScale: (scale: number) => void;
  setReducedMotion: (v: boolean) => void;
}

import { create } from "zustand";

export const useLabStore = create<LabState>((set) => ({
  experiment: "mzi",
  learningMode: "beginner",
  mathPanelOpen: true,
  assistantOpen: false,
  colorblindMode: false,
  textScale: 1,
  reducedMotion: false,
  setExperiment: (experiment) => set({ experiment }),
  setLearningMode: (learningMode) => set({ learningMode }),
  toggleMathPanel: () => set((s) => ({ mathPanelOpen: !s.mathPanelOpen })),
  toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
  setColorblindMode: (colorblindMode) => set({ colorblindMode }),
  setTextScale: (textScale) => set({ textScale }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
}));
