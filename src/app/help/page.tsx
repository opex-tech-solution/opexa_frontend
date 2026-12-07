"use client";

import {Suspense} from "react";
import {ReadinessScreens} from "@/components/readiness-screens";

export default function HelpPage(){return <Suspense fallback={null}><ReadinessScreens section="help"/></Suspense>;}
