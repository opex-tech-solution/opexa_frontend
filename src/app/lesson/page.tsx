"use client";

import {Suspense, useEffect, useState} from "react";
import {useSearchParams} from "next/navigation";
import {LessonScreens} from "@/components/lesson-screens";
import { LOW_DATA_KEY } from "@/lib/preferences";

const STEPS = new Set(["6.1","6.2","6.3","6.3b","6.4","6.5","6.6","6.6b","6.6c","6.6d","6.7","6.8","6.9","6.10","6.11a","6.11","6.12","6.12b","6.12c","6.12d","6.12e","6.12f","6.12g","6.13"]);

function LessonInner() {
  const params = useSearchParams();
  const raw = params.get("s") ?? "6.1";
  const [savedLowData,setSavedLowData]=useState(false);
  useEffect(()=>setSavedLowData(window.localStorage.getItem(LOW_DATA_KEY)==="on"),[]);
  const lowData=params.get("edge")==="low-data"||savedLowData;
  return <LessonScreens step={STEPS.has(raw) ? raw : "6.1"} lowData={lowData}/>;
}

export default function LessonPage() {
  return (
    <Suspense>
      <LessonInner/>
    </Suspense>
  );
}
