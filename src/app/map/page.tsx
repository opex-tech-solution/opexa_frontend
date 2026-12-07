"use client";

import {Suspense} from "react";
import {useSearchParams} from "next/navigation";
import {MapLoadErrorScreen, MapScreens, type MapView} from "@/components/map-screens";

const VIEWS = new Set(["5.1", "5.2", "5.3", "5.3b", "5.4", "5.5", "5.5b", "5.6", "5.7", "5.8a", "5.8b", "5.8c", "5.9"]);

function MapInner() {
  const params = useSearchParams();
  const raw = params.get("view") ?? "5.2";
  const view = (VIEWS.has(raw) ? raw : "5.2") as MapView;
  if (params.get("edge") === "load-error") return <MapLoadErrorScreen/>;
  return <MapScreens view={view}/>;
}

export default function MapPage() {
  return (
    <Suspense>
      <MapInner/>
    </Suspense>
  );
}
