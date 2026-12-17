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

export function Footer() {
  const year = new Date().getFullYear();
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();

  const footerLinks = [
    { href: "/#alat", label: t("Alat", "Tools") },
    { href: "/privasi", label: t("Privasi", "Privacy") },
    { href: "/syarat", label: t("Syarat", "Terms") },
    { href: "/tentang", label: t("Tentang", "About") },
  ];

  return (
    <footer className="mt-16 border-t border-paper-200 bg-paper-50 md:mt-24">
      <div className="container-page py-10 md:py-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-baseline rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
              aria-label={t("Utilo, kembali ke beranda", "Utilo, back to home")}
            >
              <span className="font-display text-2xl leading-none text-paper-900">
                utilo
              </span>
              <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
            </Link>
            <p className="mt-2 max-w-md text-sm text-paper-600">
              {t(
                "PDF dan gambar, tanpa ribet. Alat dokumen untuk kerja sehari-hari.",
                "PDF and images, without the fuss. Document tools for everyday work.",
              )}
            </p>
          </div>

          <nav
            aria-label={t("Navigasi footer", "Footer navigation")}
            className="flex flex-wrap gap-x-5 gap-y-2"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="inline-flex min-h-11 items-center text-sm text-paper-600 transition-colors duration-150 hover:text-paper-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-paper-200 pt-5">
          <div
            role="group"
            aria-label={t("Pilih tema tampilan", "Choose color theme")}
            className="inline-flex flex-wrap items-center gap-1 rounded-control border border-paper-300 bg-surface p-1"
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
                    "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150",
                    active
                      ? "bg-paper-900 text-paper-50"
                      : "text-paper-600 hover:text-paper-900",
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
            className="inline-flex items-center gap-1 rounded-control border border-paper-300 bg-surface p-1"
          >
            <button
              type="button"
              onClick={() => setLocale("id")}
              aria-pressed={locale === "id"}
              className={[
                "inline-flex min-h-9 cursor-pointer items-center rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150",
                locale === "id"
                  ? "bg-paper-900 text-paper-50"
                  : "text-paper-600 hover:text-paper-900",
              ].join(" ")}
            >
              Indonesia
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={[
                "inline-flex min-h-9 cursor-pointer items-center rounded-[6px] px-2.5 text-xs font-medium transition-colors duration-150",
                locale === "en"
                  ? "bg-paper-900 text-paper-50"
                  : "text-paper-600 hover:text-paper-900",
              ].join(" ")}
            >
              English
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-paper-200 pt-5 text-xs text-paper-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {t(
              "Gratis, tanpa akun, dan isi file tetap bersih.",
              "Free, no account required, and your files stay clean.",
            )}
          </p>
          <p className="num">{year} Utilo</p>
        </div>
      </div>
    </footer>
  );
}
