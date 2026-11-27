"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FirstCheckScreens } from "@/components/first-check-screens";
import { hrefFor } from "@/lib/routes";
import type { AuthScreen } from "@/components/auth-layout";

const STORAGE_KEY = "opexa:check-step";
type CheckScreen = Extract<AuthScreen, `3.${string}`>;

const subscribe = () => () => {};
const getSaved = () => sessionStorage.getItem(STORAGE_KEY) as CheckScreen | null;
const getServerSaved = () => null;

function CheckWizard({ isNew }: { isNew: boolean }) {
  const router = useRouter();
  const saved = useSyncExternalStore(subscribe, getSaved, getServerSaved);
  const [override, setOverride] = useState<CheckScreen | null>(null);
  const step = override ?? (isNew ? "3.1" : saved ?? "3.1");

  useEffect(() => {
    if (isNew) sessionStorage.removeItem(STORAGE_KEY);
  }, [isNew]);

  const go = (s: AuthScreen) => {
    if (s.startsWith("3.")) {
      const next = s as CheckScreen;
      if (next === "3.16" || next === "3.16c") sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, next);
      setOverride(next);
    } else {
      if (s !== "4.1b") sessionStorage.removeItem(STORAGE_KEY);
      router.push(hrefFor(s));
    }
  };
  const onPause = (s: CheckScreen) => sessionStorage.setItem(STORAGE_KEY, s);

  return <FirstCheckScreens screen={step} go={go} onPause={onPause} />;
}

function CheckRouter() {
  const params = useSearchParams();
  return <CheckWizard key={params.get("new") === "1" ? "new" : "resume"} isNew={params.get("new") === "1"} />;
}

export default function CheckPage() {
  return (
    <Suspense fallback={null}>
      <CheckRouter />
    </Suspense>
  );
}
