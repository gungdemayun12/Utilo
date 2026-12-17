import { Minus, ShieldCheck } from "lucide-react";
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
    <section className="grid gap-3 border-t border-paper-200 pt-8 md:grid-cols-[180px_1fr] md:gap-12">
      <p className="num text-[11px] leading-4 tracking-wide text-paper-500">
        {index} / {label}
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
      <div className="container-page pb-20 pt-6 md:pt-8 lg:pb-0">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-paper-600">
            <li>
              <Link
                to="/"
                className="inline-flex min-h-8 items-center rounded-control hover:text-paper-900"
              >
                {t("Beranda", "Home")}
              </Link>
            </li>
            <li aria-hidden="true" className="text-paper-400">
              /
            </li>
            <li className="inline-flex min-h-8 items-center" aria-current="page">
              {t("Alat", "Tools")}
            </li>
            <li aria-hidden="true" className="text-paper-400">
              /
            </li>
            <li className="inline-flex min-h-8 items-center text-paper-800">
              {tool.name}
            </li>
          </ol>
        </nav>

        <header className="mt-5 max-w-[760px]">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="neutral">{t("Gratis", "Free")}</Badge>
            <Badge tone="accent">{t("Tanpa cap di dokumen", "No in-document stamp")}</Badge>
          </div>
          <h1 className="mt-4 font-display text-[34px] leading-[1.08] tracking-tight text-paper-900 sm:text-[42px] md:text-[50px]">
            {tool.h1}
          </h1>
          <div className="tool-copy mt-4">
            {copy.intro.map((paragraph) => (
              <p key={paragraph} className="text-[15px] leading-relaxed md:text-base">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-5 flex items-start gap-2">
            <ShieldCheck
              className="mt-1 h-4 w-4 shrink-0 text-accent-600"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-paper-700">
              {t(
                "File hanya dipakai untuk proses ini dan tidak disimpan setelah sesi selesai.",
                "Files are used only for this task and are not stored after the session ends.",
              )}{" "}
              <Link to="/privasi" className="link-quiet">
                {t("Cara kami menjaga file", "How we handle files")}
              </Link>
            </p>
          </div>
        </header>

        <div className="mt-8 md:mt-10">{children}</div>

        <div className="mt-16 max-w-[880px] space-y-12 md:mt-20">
          <EditorialSection index="01" label={t("Kegunaan", "Use cases")}>
            <h2 className="text-xl font-medium tracking-tight text-paper-900 md:text-2xl">
              {t("Kapan alat ini berguna", "When this tool helps")}
            </h2>
            <div className="mt-5 space-y-5">
              {copy.when.map((item) => (
                <div key={item.title}>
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

          <EditorialSection index="04" label={t("Privasi", "Privacy")}>
            <div className="rounded-card border border-paper-200 bg-paper-100 p-4 md:p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-[15px] font-medium text-paper-900">
                    {t(
                      "File tidak disimpan setelah proses",
                      "Files are not kept after processing",
                    )}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-paper-700">
                    {copy.privacy}
                  </p>
                  <Link
                    to="/privasi"
                    className="link-quiet mt-2 inline-flex min-h-8 items-center text-sm"
                  >
                    {t("Baca kebijakan privasi", "Read privacy policy")}
                  </Link>
                </div>
              </div>
            </div>
          </EditorialSection>

          <EditorialSection index="05" label={t("Tanya", "FAQ")}>
            <Faq items={copy.faq} />
          </EditorialSection>

          <EditorialSection index="06" label={t("Lanjut", "Next")}>
            <RelatedTools current={tool.id} />
          </EditorialSection>
        </div>
      </div>
    </>
  );
}
