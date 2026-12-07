"use client";

import { TodayScreens } from "@/components/today-screens";
import { useAppGo } from "@/lib/use-app-go";
import type { AuthScreen } from "@/components/auth-layout";

export function TodayPage({ screen, track, offline = false, lowData = false }: { screen: AuthScreen; track?: string; offline?: boolean; lowData?: boolean }) {
  const go = useAppGo();
  return <TodayScreens screen={screen} go={go} track={track} offline={offline} lowData={lowData} />;
}
