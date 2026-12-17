"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TodayScreens } from "@/components/today-screens";
import { useAppGo } from "@/lib/use-app-go";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import type { AuthScreen } from "@/components/auth-layout";
import type { TodayData, WhatOpexaKnows } from "@/lib/types";

export function TodayPage({
  screen,
  track,
  offline = false,
  lowData = false,
}: {
  screen: AuthScreen;
  track?: string;
  offline?: boolean;
  lowData?: boolean;
}) {
  const go = useAppGo();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [todayData, setTodayData] = useState<TodayData | null>(null);
  const [profile, setProfile] = useState<WhatOpexaKnows | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace("/login"); return; }
    const id = user.user_id;
    api.get<TodayData>(`/v1/learners/${id}/today`).then(setTodayData).catch(() => {});
    api.get<WhatOpexaKnows>(`/v1/learners/${id}/what-opexa-knows`).then(setProfile).catch(() => {});
  }, [user, authLoading, router]);

  return (
    <TodayScreens
      screen={screen}
      go={go}
      track={track}
      offline={offline}
      lowData={lowData}
      todayData={todayData ?? undefined}
      profile={profile ?? undefined}
    />
  );
}
