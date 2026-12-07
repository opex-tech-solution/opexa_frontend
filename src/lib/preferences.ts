export const APPEARANCE_KEY = "opexa:appearance";
export const LOW_DATA_KEY = "opexa:low-data";

export function setAppearance(value: "System" | "Light" | "Dark") {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(APPEARANCE_KEY, value);
  const dark = value === "Dark" || (value === "System" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("opexa-dark", dark);
}

export function setLowData(enabled: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOW_DATA_KEY, enabled ? "on" : "off");
}
