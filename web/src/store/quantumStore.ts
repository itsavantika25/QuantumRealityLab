import { create } from "zustand";
import { blochToState } from "../engine/bloch";
import type { C } from "../engine/complex";

/** Single-qubit state prepared in the Superposition module — shared with Collapse. */
export interface QuantumStore {
  preparedQubit: C[];
  setPreparedQubit: (state: C[]) => void;
}

export const useQuantumStore = create<QuantumStore>((set) => ({
  preparedQubit: blochToState(Math.PI / 3, Math.PI / 4),
  setPreparedQubit: (preparedQubit) => set({ preparedQubit }),
}));
