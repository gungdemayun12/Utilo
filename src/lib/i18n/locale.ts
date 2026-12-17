export type Locale = "id" | "en";

export const LOCALE_STORAGE_KEY = "utilo:lang";

function readInitialLocale(): Locale {
  if (typeof window === "undefined") return "id";
  try {
    const query = new URLSearchParams(window.location.search).get("lang");
    if (query === "id" || query === "en") return query;
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === "id" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "id";
}

let activeLocale: Locale = readInitialLocale();

export function getActiveLocale(): Locale {
  return activeLocale;
}

export function setActiveLocale(next: Locale): void {
  activeLocale = next;
  if (typeof document !== "undefined") {
    document.documentElement.lang = next;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
  }
}

export function tPick<T>(idText: T, enText: T, locale: Locale = activeLocale): T {
  return locale === "en" ? enText : idText;
}
