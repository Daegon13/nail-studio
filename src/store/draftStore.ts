"use client";

import { create } from "zustand";

type DraftCore = {
  step: 1 | 2 | 3 | 4 | 5;
  // When coming from /disenador we keep a reference so /adminv1 can show it.
  designId?: string | null;
  serviceId: string | null;
  techniqueId: string | null;
  dateKey: string | null; // yyyy-MM-dd
  startISO: string | null;
  addOnIds: string[];
  client: { name: string; phone: string; email?: string };
  notes: string;
};

type DraftState = DraftCore & {
  set: (patch: Partial<DraftCore>) => void;
  reset: () => void;
};

const initial: DraftCore = {
  step: 1,
  designId: null,
  serviceId: null,
  techniqueId: null,
  dateKey: null,
  startISO: null,
  addOnIds: [],
  client: { name: "", phone: "", email: "" },
  notes: ""
};

export const useDraftStore = create<DraftState>((set) => ({
  ...initial,
  set: (patch) => set(patch),
  reset: () => set({ ...initial })
}));
