"use client";

import { useRouter } from "next/navigation";
import type { AuthScreen } from "@/components/auth-layout";
import { hrefFor } from "@/lib/routes";

export function useAppGo() {
  const router = useRouter();
  return (screen: AuthScreen, param?: string) => router.push(hrefFor(screen, param));
}
