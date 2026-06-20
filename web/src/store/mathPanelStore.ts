import { create } from "zustand";

export interface MathLine {
  label: string;
  value: string;
}

export interface MathPanelState {
  title: string;
  equation: string;
  lines: MathLine[];
  matrix?: string;
  note?: string;
  setPanel: (data: Partial<Omit<MathPanelState, "setPanel">>) => void;
}

export const useMathPanelStore = create<MathPanelState>((set) => ({
  title: "Quantum state",
  equation: "|ψ⟩ = α|0⟩ + β|1⟩",
  lines: [],
  setPanel: (data) => set((s) => ({ ...s, ...data })),
}));
