"use client";

import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FirstCheckScreens } from "@/components/first-check-screens";
import { hrefFor } from "@/lib/routes";
import type { AuthScreen } from "@/components/auth-layout";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import type { Assessment } from "@/lib/types";

const STORAGE_KEY = "opexa:check-step";
type CheckScreen = Extract<AuthScreen, `3.${string}`>;

const subscribe = () => () => {};
const getSaved = () => sessionStorage.getItem(STORAGE_KEY) as CheckScreen | null;
const getServerSaved = () => null;

function CheckWizard({ isNew, saveWarning, initialStep }: { isNew: boolean; saveWarning: boolean; initialStep: CheckScreen | null }) {
  const router = useRouter();
  const { user } = useAuth();
  const saved = useSyncExternalStore(subscribe, getSaved, getServerSaved);
  const [override, setOverride] = useState<CheckScreen | null>(null);
  const step = override ?? initialStep ?? (isNew ? "3.1" : saved ?? "3.1");

  useEffect(() => {
    if (isNew) sessionStorage.removeItem(STORAGE_KEY);
  }, [isNew]);

  const go = (s: AuthScreen) => {
    if (s.startsWith("3.")) {
      const next = s as CheckScreen;
      if (next === "3.16" || next === "3.16c") sessionStorage.removeItem(STORAGE_KEY);
      else sessionStorage.setItem(STORAGE_KEY, next);
      if (next === "3.2" && user) {
        api.post<Assessment>(`/v1/learners/${user.user_id}/check`).catch(() => {});
      }
      setOverride(next);
    } else {
      if (s !== "4.1b") sessionStorage.removeItem(STORAGE_KEY);
      router.push(hrefFor(s));
    }
  };
  const onPause = (s: CheckScreen) => sessionStorage.setItem(STORAGE_KEY, s);

  return <FirstCheckScreens screen={step} go={go} onPause={onPause} saveWarning={saveWarning} />;
}

function CheckRouter() {
  const params = useSearchParams();
  const initial = params.get("s");
  const initialStep = initial?.startsWith("3.") ? initial as CheckScreen : null;
  const saveWarning = params.get("edge") === "save";
  return <CheckWizard key={`${params.get("new") === "1" ? "new" : "resume"}-${initialStep ?? ""}-${saveWarning}`} isNew={params.get("new") === "1"} initialStep={initialStep} saveWarning={saveWarning} />;
}

export default function CheckPage() {
  return (
    <Suspense fallback={null}>
      <CheckRouter />
    </Suspense>
  );
}
