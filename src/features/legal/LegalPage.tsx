import type { ReactNode } from "react";
import { getSiteUpdated } from "../../content/site";
import type { RouteSeo } from "../../content/seo";
import { useLocale } from "../../contexts/LocaleContext";
import { Seo } from "../../lib/seo/Seo";

type LegalPageProps = {
  seo: RouteSeo;
  kicker: string;
  title: string;
  intro: string;
  children: ReactNode;
};

export function LegalPage({
  seo,
  kicker,
  title,
  intro,
  children,
}: LegalPageProps) {
  const { locale, t } = useLocale();
  const updated = getSiteUpdated(locale);

  return (
    <>
      <Seo {...seo} />
      <div className="container-page pt-10 md:pt-14">
        <div className="max-w-[860px]">
          <p className="kicker">{kicker}</p>
          <h1
            tabIndex={-1}
            className="mt-3 font-display text-[42px] leading-[0.98] tracking-tight text-paper-900 focus:outline-none sm:text-[52px] md:text-[60px]"
          >
            {title}
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-paper-700">
            {intro}
          </p>
          <p className="num mt-5 text-[11px] tracking-wide text-paper-500">
            {t(`Diperbarui ${updated}`, `Updated ${updated}`)}
          </p>
        </div>

        <div className="legal-prose mt-10 border-t border-paper-300 pt-8 md:mt-12">
          {children}
        </div>
      </div>
    </>
  );
}
