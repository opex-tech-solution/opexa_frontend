"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { TodayPage } from "@/components/today-page";
import type { AuthScreen } from "@/components/auth-layout";

const SCREENS: Record<string, Record<string, AuthScreen>> = {
  "one-step-equations": { "1": "4.9", "2": "4.10", result: "4.11" },
  "word-problems": { "1": "4.12", "2": "4.13", result: "4.14" },
};

function QuickCheck() {
  const { flow, step } = useParams<{ flow: string; step: string }>();
  const screen = SCREENS[flow]?.[step] ?? "4.9";
  return <TodayPage screen={screen} />;
}

export default function QuickCheckPage() {
  return (
    <Suspense fallback={null}>
      <QuickCheck />
    </Suspense>
  );
}
