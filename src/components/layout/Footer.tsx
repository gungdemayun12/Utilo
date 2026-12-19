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

  const footerLinks = [
    { href: "/#alat", label: t("Semua alat", "All tools") },
    { href: "/tentang", label: t("Tentang", "About") },
    { href: "/syarat", label: t("Syarat & ketentuan", "Terms") },
  ];

  return (
    <footer className="mt-20 border-t border-paper-200 bg-spot text-spot-ink md:mt-28">
      <div className="container-page py-12 md:py-16">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-12">
          <div>
            <Link
              to="/"
              className={`inline-flex min-h-11 items-center rounded-control ${FOOTER_FOCUS}`}
              aria-label={t("Utilo, kembali ke beranda", "Utilo, back to home")}
            >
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
                "PDF dan gambar, tanpa ribet. Alat dokumen untuk kerja sehari-hari.",
                "PDF and images, without the fuss. Document tools for everyday work.",
              )}
            </p>
          </div>

          <nav
            aria-label={t("Navigasi footer", "Footer navigation")}
            className="flex flex-col items-start gap-1 sm:flex-row sm:gap-6"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-control text-sm font-medium text-spot-ink transition-colors duration-150 hover:text-spot-accent sm:justify-start ${FOOTER_FOCUS}`}
              >
                {link.label}
              </Link>
            ))}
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
