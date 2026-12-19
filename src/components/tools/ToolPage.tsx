import { Minus } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { getToolCopy } from "../../content/toolCopy";
import type { ToolDefinition } from "../../content/tools";
import { toolSeo } from "../../content/seo";
import { useLocale } from "../../contexts/LocaleContext";
import { Seo } from "../../lib/seo/Seo";
import {
  breadcrumbSchema,
  faqSchema,
  softwareSchema,
} from "../../lib/seo/schema";
import { Badge } from "../ui/Badge";
import { Faq } from "./Faq";
import { RelatedTools } from "./RelatedTools";

type ToolPageProps = {
  tool: ToolDefinition;
  children: ReactNode;
};

function EditorialSection({
  index,
  label,
  children,
}: {
  index: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3 border-t border-paper-300 pt-8 md:grid-cols-[160px_1fr] md:gap-12">
      <p className="num flex items-center gap-2 text-[11px] leading-4 tracking-[0.08em] text-paper-500">
        <span className="text-accent-700">{index}</span>
        <span aria-hidden="true">/</span>
        <span>{label}</span>
      </p>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function ToolPage({ tool, children }: ToolPageProps) {
  const { locale, t } = useLocale();
  const copy = getToolCopy(tool.id, locale);
  const seo = toolSeo(tool);
  const schema = [
    softwareSchema({
      name: tool.name,
      description: tool.seoDescription,
      path: tool.route,
    }),
    breadcrumbSchema([
      { name: t("Beranda", "Home"), path: "/" },
      { name: tool.name, path: tool.route },
    ]),
    faqSchema(copy.faq),
  ];

  return (
    <>
      <Seo {...seo} schema={schema} />
      <div className="container-page pb-20 pt-4 md:pt-6 lg:pb-0">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-paper-600">
            <li>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center rounded-control px-1.5 transition-colors duration-150 hover:bg-paper-100 hover:text-paper-900"
              >
                {t("Beranda", "Home")}
              </Link>
            </li>
            <li aria-hidden="true" className="text-paper-500">
              /
            </li>
            <li className="inline-flex min-h-11 items-center px-1.5">
              {t("Alat", "Tools")}
            </li>
            <li aria-hidden="true" className="text-paper-500">
              /
            </li>
            <li
              className="inline-flex min-h-11 items-center px-1.5 text-paper-800"
              aria-current="page"
            >
              {tool.name}
            </li>
          </ol>
        </nav>

        <header className="mt-4 max-w-[780px] border-b border-paper-200 pb-8 md:mt-6 md:pb-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{t("Gratis", "Free")}</Badge>
            <Badge tone="accent">
              {t("Tanpa cap di dokumen", "No in-document stamp")}
            </Badge>
          </div>
          <h1 className="mt-4 font-display text-[clamp(2rem,6.5vw,3.2rem)] leading-[1.02] tracking-[-0.015em] text-paper-900">
            {tool.h1}
          </h1>
          <div className="tool-copy mt-4">
            {copy.intro.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[15px] leading-relaxed md:text-base"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </header>

        <div className="mt-8 md:mt-10">{children}</div>

        <div className="mt-16 max-w-[900px] space-y-12 md:mt-20">
          <EditorialSection index="01" label={t("Kegunaan", "Use cases")}>
            <h2 className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl">
              {t("Kapan alat ini berguna", "When this tool helps")}
            </h2>
            <div className="mt-5 divide-y divide-paper-200">
              {copy.when.map((item) => (
                <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                  <h3 className="text-[15px] font-medium text-paper-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 max-w-[64ch] text-sm leading-relaxed text-paper-600">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </EditorialSection>

          <EditorialSection index="02" label={t("Langkah", "Steps")}>
            <h2 className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl">
              {t("Cara pakai", "How to use")}
            </h2>
            <ol className="mt-5 space-y-3">
              {copy.steps.map((step, index) => (
                <li key={step} className="grid grid-cols-[28px_1fr] gap-3">
                  <span className="num pt-0.5 text-xs text-accent-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-relaxed text-paper-700">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </EditorialSection>

          <EditorialSection index="03" label={t("Batas", "Limits")}>
            <h2 className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl">
              {t("Yang perlu diketahui", "What to keep in mind")}
            </h2>
            <ul className="mt-5 space-y-3">
              {copy.limits.map((limit) => (
                <li key={limit} className="flex gap-3">
                  <Minus
                    className="mt-1 h-4 w-4 shrink-0 text-paper-500"
                    aria-hidden="true"
                  />
                  <span className="text-sm leading-relaxed text-paper-700">
                    {limit}
                  </span>
                </li>
              ))}
            </ul>
          </EditorialSection>

          <EditorialSection index="04" label={t("Tanya", "FAQ")}>
            <Faq items={copy.faq} />
          </EditorialSection>

          <EditorialSection index="05" label={t("Lanjut", "Next")}>
            <RelatedTools current={tool.id} />
          </EditorialSection>
        </div>
      </div>
    </>
  );
}
