import type { AuthScreen } from "@/components/auth-layout";

const TODAY_VIEWS: Record<string, string> = {
  "4.1": "first",
  "4.1b": "partway",
  "4.3": "weekly",
  "4.4": "unsure",
  "4.8": "done",
};

const QUICK_CHECK: Record<string, [string, string]> = {
  "4.9": ["one-step-equations", "1"],
  "4.10": ["one-step-equations", "2"],
  "4.11": ["one-step-equations", "result"],
  "4.12": ["word-problems", "1"],
  "4.13": ["word-problems", "2"],
  "4.14": ["word-problems", "result"],
};

export function hrefFor(screen: AuthScreen, param?: string): string {
  switch (screen) {
    case "1.1": return "/";
    case "1.2": return "/login";
    case "1.3": return "/login/phone";
    case "1.4": return "/signup";
    case "1.5": return "/signup/verify";
    case "1.6": return "/forgot-password";
    case "1.7": return "/forgot-password/verify";
    case "1.8": return "/reset-password";
    case "2.1": return "/onboarding";
    case "2.2": return "/onboarding/school-code";
    case "2.3":
    case "2.4": return "/onboarding/about-you";
    case "2.5": return "/onboarding/sharing";
    case "2.6": return "/onboarding/guardian";
    case "2.7": return "/onboarding/ready";
    case "3.1": return "/check?new=1";
    case "3.16":
    case "3.16c": return "/map";
    case "4.2": return "/today";
    case "4.5": return "/today/why";
    case "4.6": return "/today/notifications";
    case "4.7": return `/today/tracks/${param ?? "foundation"}`;
    default:
      if (screen.startsWith("3.")) return "/check";
      if (TODAY_VIEWS[screen]) return `/today?view=${TODAY_VIEWS[screen]}`;
      if (QUICK_CHECK[screen]) {
        const [flow, step] = QUICK_CHECK[screen];
        return `/today/check/${flow}/${step}`;
      }
      return "/today";
  }
}

export function backHrefFor(screen: AuthScreen): string | null {
  switch (screen) {
    case "1.2":
    case "1.3":
    case "1.4": return "/";
    case "1.5": return "/signup";
    case "1.6": return "/login/phone";
    case "1.7": return "/forgot-password";
    case "1.8": return "/forgot-password/verify";
    default: return null;
  }
}
