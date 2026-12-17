import type { Locale } from "../lib/i18n/locale";

export const SITE_CONTACT_EMAIL = "halo@utilo.app";

export const SITE_UPDATED = "16 Desember 2026";

export const SITE_AUTHOR = "Tim Utilo";

export const SITE_PORTFOLIO_URL = "";

export function getSiteUpdated(locale: Locale = "id"): string {
  return locale === "en" ? "December 16, 2026" : SITE_UPDATED;
}

export function getSiteAuthor(locale: Locale = "id"): string {
  return locale === "en" ? "Utilo Team" : SITE_AUTHOR;
}
