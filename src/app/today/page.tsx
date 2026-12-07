"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TodayPage } from "@/components/today-page";
import type { AuthScreen } from "@/components/auth-layout";
import { LOW_DATA_KEY } from "@/lib/preferences";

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
  const [savedLowData, setSavedLowData] = useState(false);
  useEffect(() => setSavedLowData(window.localStorage.getItem(LOW_DATA_KEY) === "on"), []);
  const edge = params.get("edge");
  const offline = edge === "offline";
  const lowData = edge === "low-data" || (savedLowData && edge !== "offline");
  return <TodayPage screen={lowData ? "4.1" : screen} offline={offline} lowData={lowData} />;
}

export default function TodayRoute() {
  return (
    <Suspense fallback={null}>
      <TodayDashboard />
    </Suspense>
  );
}
