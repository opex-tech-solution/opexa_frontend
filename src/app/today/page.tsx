"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { TodayPage } from "@/components/today-page";
import type { AuthScreen } from "@/components/auth-layout";

const VIEWS: Record<string, AuthScreen> = {
  first: "4.1",
  partway: "4.1b",
  weekly: "4.3",
  unsure: "4.4",
  done: "4.8",
};

function TodayDashboard() {
  const params = useSearchParams();
  const screen = VIEWS[params.get("view") ?? ""] ?? "4.2";
  return <TodayPage screen={screen} />;
}

export default function TodayRoute() {
  return (
    <Suspense fallback={null}>
      <TodayDashboard />
    </Suspense>
  );
}
