import { useLocale } from "../../contexts/LocaleContext";

export function SkipLink() {
  const { t } = useLocale();
  return (
    <a href="#main" className="skip-link">
      {t("Lewati ke konten", "Skip to content")}
    </a>
  );
}
