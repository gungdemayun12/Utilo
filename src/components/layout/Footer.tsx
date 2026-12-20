import { Monitor, Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "../../contexts/LocaleContext";
import { useTheme, type ThemeMode } from "../../contexts/ThemeContext";

const THEME_OPTIONS: {
  id: ThemeMode;
  icon: typeof Monitor;
  labelId: string;
  labelEn: string;
}[] = [
  { id: "system", icon: Monitor, labelId: "Sistem", labelEn: "System" },
  { id: "light", icon: Sun, labelId: "Terang", labelEn: "Light" },
  { id: "dark", icon: Moon, labelId: "Gelap", labelEn: "Dark" },
];

const FOOTER_FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent";

export function Footer() {
  const year = new Date().getFullYear();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();

  const toolLinks = [
    { href: "/kompres-pdf", labelId: "Kompres PDF", labelEn: "Compress PDF" },
    { href: "/pdf-ke-word", labelId: "PDF ke Word", labelEn: "PDF to Word" },
    { href: "/gambar-ke-pdf", labelId: "Gambar ke PDF", labelEn: "Images to PDF" },
    { href: "/tanda-tangan", labelId: "Tanda tangan", labelEn: "Signature" },
    { href: "/#alat", labelId: "Semua alat", labelEn: "All tools" },
  ];

  const infoLinks = [
    { href: "/tentang", labelId: "Tentang", labelEn: "About" },
    { href: "/#tanya", labelId: "Pertanyaan", labelEn: "FAQ" },
    { href: "/syarat", labelId: "Syarat & ketentuan", labelEn: "Terms" },
  ];

  return (
    <footer className="mt-20 border-t border-paper-200 bg-spot text-spot-ink md:mt-28">
      <div className="container-page py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.55fr)_minmax(0,0.55fr)] md:items-start md:gap-12">
          <div>
            <Link
              to="/"
              className={`inline-flex min-h-11 items-center rounded-control ${FOOTER_FOCUS}`}
              aria-label={t("Utilo, kembali ke beranda", "Utilo, back to home")}
            >
              <img
                src="/logo-u-paper.svg"
                alt=""
                width={40}
                height={40}
                className="mr-3 h-10 w-10 shrink-0"
              />
              <span className="font-display text-[34px] leading-none text-spot-ink">
                utilo
              </span>
              <span
                className="ml-1 h-2 w-2 rounded-full bg-spot-accent"
                aria-hidden="true"
              />
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-spot-muted">
              {t(
                "Alat PDF, Office, dan gambar untuk kerja harian. Gratis dan tanpa akun.",
                "PDF, Office, and image tools for everyday work. Free and no account.",
              )}
            </p>
          </div>

          <nav aria-label={t("Alat populer", "Popular tools")}>
            <p className="num text-[10px] uppercase tracking-[0.1em] text-spot-muted">
              {t("Alat", "Tools")}
            </p>
            <ul className="mt-2">
              {toolLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className={`-ml-2 inline-flex min-h-11 min-w-11 items-center px-2 text-sm text-spot-muted transition-colors duration-150 hover:text-spot-ink ${FOOTER_FOCUS}`}
                  >
                    {t(link.labelId, link.labelEn)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("Informasi Utilo", "Utilo information")}>
            <p className="num text-[10px] uppercase tracking-[0.1em] text-spot-muted">
              {t("Utilo", "Utilo")}
            </p>
            <ul className="mt-2">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className={`-ml-2 inline-flex min-h-11 min-w-11 items-center px-2 text-sm text-spot-muted transition-colors duration-150 hover:text-spot-ink ${FOOTER_FOCUS}`}
                  >
                    {t(link.labelId, link.labelEn)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-spot-line pt-6">
          <div
            role="group"
            aria-label={t("Pilih tema tampilan", "Choose color theme")}
            className="inline-flex flex-wrap items-center gap-1 rounded-control border border-spot-line bg-spot-raised p-1"
          >
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTheme(option.id)}
                  aria-pressed={active}
                  className={[
                    `inline-flex min-h-11 items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150 ${FOOTER_FOCUS}`,
                    active
                      ? "bg-spot-ink text-spot"
                      : "text-spot-muted hover:bg-spot-line/60 hover:text-spot-ink",
                  ].join(" ")}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(option.labelId, option.labelEn)}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label={t("Pilih bahasa", "Choose language")}
            className="inline-flex items-center gap-1 rounded-control border border-spot-line bg-spot-raised p-1"
          >
            <button
              type="button"
              onClick={() => setLocale("id")}
              aria-pressed={locale === "id"}
              className={[
                `inline-flex min-h-11 items-center rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150 ${FOOTER_FOCUS}`,
                locale === "id"
                  ? "bg-spot-ink text-spot"
                  : "text-spot-muted hover:bg-spot-line/60 hover:text-spot-ink",
              ].join(" ")}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={[
                `inline-flex min-h-11 items-center rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150 ${FOOTER_FOCUS}`,
                locale === "en"
                  ? "bg-spot-ink text-spot"
                  : "text-spot-muted hover:bg-spot-line/60 hover:text-spot-ink",
              ].join(" ")}
            >
              English
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-spot-line pt-5 text-xs text-spot-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t(
              "Gratis, tanpa akun, dan tanpa cap di dokumen.",
              "Free, no account, and no in-document stamp.",
            )}
          </p>
          <p className="num">{year} Utilo</p>
        </div>
      </div>
    </footer>
  );
}
