"use client";

import { useRouter } from "next/navigation";
import { AuthenticationLayout, type AuthScreen } from "@/components/auth-layout";
import { AuthScreens } from "@/components/auth-screens";
import { useAppGo } from "@/lib/use-app-go";
import { backHrefFor } from "@/lib/routes";

export function AuthPage({ screen }: { screen: AuthScreen }) {
  const go = useAppGo();
  const router = useRouter();
  const back = backHrefFor(screen);

  return (
    <AuthenticationLayout screen={screen} onBack={back ? () => router.push(back) : undefined}>
      <AuthScreens screen={screen} go={go} />
    </AuthenticationLayout>
  );
}
