"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SkyMood } from "@/types";

interface SkyMoodContextValue {
  mood: SkyMood;
  setMood: (mood: SkyMood) => void;
}

const SkyMoodContext = createContext<SkyMoodContextValue | null>(null);

export function SkyMoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState<SkyMood>("daylight");

  const value = useMemo<SkyMoodContextValue>(
    () => ({
      mood,
      setMood,
    }),
    [mood],
  );

  return (
    <SkyMoodContext.Provider value={value}>{children}</SkyMoodContext.Provider>
  );
}

export function useSkyMood(): SkyMoodContextValue {
  const context = useContext(SkyMoodContext);
  if (!context) {
    throw new Error("useSkyMood must be used within a SkyMoodProvider");
  }
  return context;
}
