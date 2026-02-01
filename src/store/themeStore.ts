"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Accent } from "@/types";

type ThemeState = {
  accent: Accent;
  setAccent: (accent: Accent) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      accent: "magenta",
      setAccent: (accent) => set({ accent })
    }),
    { name: "nails.theme.v1" }
  )
);
