import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getRouteSeo } from "../../content/seo";
import { useLocale } from "../../contexts/LocaleContext";
import { Seo } from "../../lib/seo/Seo";

export function NotFoundPage() {
  const { locale, t } = useLocale();
  const seo = getRouteSeo(locale).notFound;

  return (
    <>
      <Seo {...seo} />
      <div className="container-page flex min-h-[54vh] flex-col justify-center py-16 md:py-24">
        <div className="max-w-[620px]">
          <p className="num text-[11px] tracking-[0.14em] text-paper-500">
            {t("404 / TIDAK DITEMUKAN", "404 / NOT FOUND")}
          </p>
          <h1
            tabIndex={-1}
            className="mt-4 font-display text-[46px] leading-[0.98] tracking-tight text-paper-900 focus:outline-none sm:text-[58px]"
          >
            {t("Halaman tidak ditemukan.", "Page not found.")}
          </h1>
          <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-paper-700">
            {t(
              "Alamat ini tidak ada atau sudah dipindahkan. Coba kembali ke beranda atau pilih alat dari daftar.",
              "This address does not exist or has been moved. Return to the home page or choose a tool from the list.",
            )}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-control bg-accent-solid px-5 text-[15px] font-medium text-white transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
            >
              {t("Kembali ke beranda", "Back to home")}
            </Link>
            <Link
              to="/#alat"
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-control border border-paper-500 bg-surface px-5 text-[15px] font-medium text-paper-900 transition-colors duration-150 hover:bg-paper-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
            >
              {t("Lihat alat", "View tools")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
