"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { TodayPage } from "@/components/today-page";

function TrackInfo() {
  const { track } = useParams<{ track: string }>();
  return <TodayPage screen="4.7" track={track} />;
}

export default function TrackInfoPage() {
  return (
    <Suspense fallback={null}>
      <TrackInfo />
    </Suspense>
  );
}
