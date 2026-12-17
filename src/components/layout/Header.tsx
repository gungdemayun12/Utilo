import { Monitor, Moon, ShieldCheck, Sun } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { getNavLinks } from "../../content/tools";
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

export function Header() {
  const location = useLocation();
  const isPrivacy = location.pathname === "/privasi";
  const { theme, setTheme } = useTheme();
  const { locale, setLocale, t } = useLocale();
  const navLinks = getNavLinks(locale);

  const currentThemeOption =
    THEME_OPTIONS.find((item) => item.id === theme) ?? THEME_OPTIONS[0];
  const CurrentThemeIcon = currentThemeOption.icon;

  function cycleTheme() {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-paper-200 bg-paper-50">
      <div className="container-page flex h-[52px] items-center justify-between gap-2 md:h-14 md:gap-4">
        <Link
          to="/"
          aria-label={t("Utilo, kembali ke beranda", "Utilo, back to home")}
          className="flex shrink-0 items-baseline rounded-control px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
        >
          <span className="font-display text-[26px] leading-none tracking-tight text-paper-900 md:text-[28px]">
            utilo
          </span>
          <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
        </Link>

        <nav
          aria-label={t("Navigasi utama", "Main navigation")}
          className="flex min-w-0 items-center gap-1 md:gap-5"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={[
                "inline-flex min-h-11 items-center rounded-control px-2 text-[13px] transition-colors duration-150 hover:bg-paper-100 hover:text-paper-900 md:px-0 md:text-sm md:hover:bg-transparent",
                link.href === "/privasi" && isPrivacy
                  ? "font-medium text-paper-900"
                  : "text-paper-600",
              ].join(" ")}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <span
            className="hidden items-center gap-1.5 text-[11px] text-paper-600 lg:flex"
            title={t(
              "Tanpa akun dan tanpa cap di dokumen",
              "No account and no in-document stamp",
            )}
          >
            <ShieldCheck className="h-4 w-4 text-accent-600" aria-hidden="true" />
            {t("Privat", "Private")}
          </span>

          {/* Mobile compact controls (320px-safe) */}
          <button
            type="button"
            onClick={() => setLocale(locale === "id" ? "en" : "id")}
            aria-label={t(
              "Bahasa Indonesia aktif. Ganti ke English",
              "English active. Switch to Indonesian",
            )}
            title={t("Ganti bahasa ke English", "Switch language to Indonesian")}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-control border border-paper-300 bg-surface px-2 font-mono text-xs font-medium text-paper-800 transition-colors duration-150 hover:bg-paper-100 md:hidden"
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={t(
              `Tema ${currentThemeOption.labelId}. Klik untuk ganti tema`,
              `Theme ${currentThemeOption.labelEn}. Click to change theme`,
            )}
            title={t(
              `Tema: ${currentThemeOption.labelId}`,
              `Theme: ${currentThemeOption.labelEn}`,
            )}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-control border border-paper-300 bg-surface text-paper-800 transition-colors duration-150 hover:bg-paper-100 md:hidden"
          >
            <CurrentThemeIcon className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Desktop segmented language switcher */}
          <div
            role="group"
            aria-label={t("Pilihan bahasa", "Language switcher")}
            className="hidden items-center rounded-control border border-paper-300 bg-surface p-0.5 md:inline-flex"
          >
            {(["id", "en"] as const).map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  aria-pressed={active}
                  aria-label={code === "id" ? "ID, Bahasa Indonesia" : "EN, English"}
                  title={code === "id" ? "Bahasa Indonesia" : "English"}
                  className={[
                    "inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-[6px] px-2 font-mono text-[11px] font-medium transition-colors duration-150",
                    active
                      ? "bg-paper-900 text-paper-50"
                      : "text-paper-600 hover:text-paper-900",
                  ].join(" ")}
                >
                  {code.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Desktop 3-mode theme switcher */}
          <div
            role="group"
            aria-label={t("Pilihan tema", "Theme switcher")}
            className="hidden items-center rounded-control border border-paper-300 bg-surface p-0.5 md:inline-flex"
          >
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = theme === option.id;
              const label = t(option.labelId, option.labelEn);
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTheme(option.id)}
                  aria-pressed={active}
                  aria-label={t(`Tema ${label}`, `${label} theme`)}
                  title={label}
                  className={[
                    "inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-[6px] px-2 transition-colors duration-150",
                    active
                      ? "bg-paper-900 text-paper-50"
                      : "text-paper-600 hover:text-paper-900",
                  ].join(" ")}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <Link
            to="/kompres-pdf"
            className="hidden min-h-11 items-center justify-center rounded-control bg-accent-solid px-3 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active sm:inline-flex md:px-4 md:text-sm"
            aria-label={t("Kompres PDF", "Compress PDF")}
          >
            {t("Kompres PDF", "Compress PDF")}
          </Link>
        </div>
      </div>
    </header>
  );
}
