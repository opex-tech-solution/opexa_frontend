"use client";

import { AuthenticationLayout, type AuthScreen } from "@/components/auth-layout";
import { OnboardingScreens } from "@/components/onboarding-screens";
import { useOnboardingPath, type LearningPath } from "@/components/onboarding-context";
import { useAppGo } from "@/lib/use-app-go";

function resolveScreen(base: AuthScreen, path: LearningPath): AuthScreen {
  if (base === "2.3" || base === "2.4") return path === "school" ? "2.4" : "2.3";
  return base;
}

export function OnboardingPage({ screen }: { screen: AuthScreen }) {
  const { path, setPath } = useOnboardingPath();
  const go = useAppGo();
  const resolved = resolveScreen(screen, path);
  return (
    <AuthenticationLayout screen={resolved}>
      <OnboardingScreens screen={resolved} go={go} path={path} setPath={setPath} />
    </AuthenticationLayout>
  );
}
