"use client";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { APPEARANCE_KEY, setAppearance } from "@/lib/preferences";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(APPEARANCE_KEY) || "System";
    const isDark =
      stored === "Dark" ||
      (stored === "System" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(isDark);
    setMounted(true);
  }, []);

  function toggle() {
    const next = dark ? "Light" : "Dark";
    setAppearance(next);
    setDark(!dark);
  }

  if (!mounted) return null;

  return (
    <button
      className="theme-fab"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
