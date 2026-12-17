import { SITE_URL } from "../../content/seo";
import type { Locale } from "../i18n/locale";

type FaqLike = {
  question: string;
  answer: string;
};

export function websiteSchema(locale: Locale = "id"): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Utilo",
    url: SITE_URL,
    inLanguage: locale,
    description:
      locale === "en"
        ? "PDF and image tools for everyday work. Free, with no account required."
        : "Alat PDF dan gambar untuk kerja sehari-hari. Gratis dan tanpa akun.",
  };
}

export function faqSchema(items: FaqLike[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function softwareSchema(input: {
  name: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: input.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    description: input.description,
    url: `${SITE_URL}${input.path === "/" ? "/" : input.path}`,
  };
}

export function breadcrumbSchema(
  items: { name: string; path: string }[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
