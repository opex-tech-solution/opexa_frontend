"use client";

import {Suspense} from "react";
import {ReadinessScreens} from "@/components/readiness-screens";

export default function MePage(){return <Suspense fallback={null}><ReadinessScreens section="me"/></Suspense>;}
