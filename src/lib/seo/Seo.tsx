import { useEffect } from "react";
import { SITE_URL, type RouteSeo } from "../../content/seo";
import { useLocale } from "../../contexts/LocaleContext";

type SeoProps = RouteSeo & {
  image?: string;
  schema?: Record<string, unknown> | Record<string, unknown>[];
};

function setMeta(attribute: "name" | "property", key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }

  tag.setAttribute("content", content);
}

function setCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }

  link.setAttribute("href", href);
}

function setSchema(schema?: Record<string, unknown> | Record<string, unknown>[]) {
  const id = "utilo-structured-data";
  const existing = document.getElementById(id);

  if (!schema) {
    existing?.remove();
    return;
  }

  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = id;
  script.textContent = JSON.stringify(schema);
  if (existing) {
    existing.replaceWith(script);
  } else {
    document.head.appendChild(script);
  }
}

export function Seo({ title, description, path, noindex, image, schema }: SeoProps) {
  const { locale } = useLocale();

  useEffect(() => {
    const canonical = `${SITE_URL}${path === "/" ? "/" : path}`;
    const imageUrl = image
      ? image.startsWith("http")
        ? image
        : `${SITE_URL}${image}`
      : `${SITE_URL}/og-default.png`;

    document.title = title;
    document.documentElement.lang = locale;

    setMeta("name", "description", description);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:locale", locale === "en" ? "en_US" : "id_ID");
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", imageUrl);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", imageUrl);
    setCanonical(canonical);
    setSchema(schema);
  }, [description, image, locale, noindex, path, schema, title]);

  return null;
}
