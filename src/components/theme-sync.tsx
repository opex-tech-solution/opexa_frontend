"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { APPEARANCE_KEY, setAppearance } from "@/lib/preferences";

export function ThemeSync() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  useEffect(() => {
    const override = searchParams.get("theme");
    const appearance = (override || window.localStorage.getItem(APPEARANCE_KEY) || "System") as "System" | "Light" | "Dark";
    if (override === "light" || override === "dark") {
      document.documentElement.classList.toggle("opexa-dark", override === "dark");
    } else setAppearance(appearance);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      if (!searchParams.get("theme") && window.localStorage.getItem(APPEARANCE_KEY) === "System") setAppearance("System");
    };
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [pathname, searchParams]);
  return null;
}
