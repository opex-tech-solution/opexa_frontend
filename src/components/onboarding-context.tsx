"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type LearningPath = "school" | "home" | null;

const OnboardingPathContext = createContext<{ path: LearningPath; setPath: (p: LearningPath) => void }>({
  path: null,
  setPath: () => {},
});

const STORAGE_KEY = "opexa:learning-path";

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [path, setPathState] = useState<LearningPath>(() =>
    typeof window !== "undefined" ? (sessionStorage.getItem(STORAGE_KEY) as LearningPath) ?? null : null
  );
  const setPath = (p: LearningPath) => {
    setPathState(p);
    if (typeof window !== "undefined") {
      if (p) sessionStorage.setItem(STORAGE_KEY, p);
      else sessionStorage.removeItem(STORAGE_KEY);
    }
  };
  return <OnboardingPathContext.Provider value={{ path, setPath }}>{children}</OnboardingPathContext.Provider>;
}

export function useOnboardingPath() {
  return useContext(OnboardingPathContext);
}
