"use client";

import {Suspense} from "react";
import {ReadinessScreens} from "@/components/readiness-screens";

export default function ReadinessPage(){return <Suspense fallback={null}><ReadinessScreens section="readiness"/></Suspense>;}
