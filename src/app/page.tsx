"use client";

import { AuthenticationLayout } from "@/components/auth-layout";
import { WelcomeScreen } from "@/components/auth-screens";
import { useAppGo } from "@/lib/use-app-go";

export default function Home() {
  const go = useAppGo();
  return (
    <AuthenticationLayout screen="1.1">
      <WelcomeScreen go={go} />
    </AuthenticationLayout>
  );
}
