import { useLocale } from "../../contexts/LocaleContext";
import { formatBytes, reductionPercent } from "../../lib/format/bytes";

type SizeDeltaProps = {
  before: number;
  after: number;
  targetBytes?: number;
  compact?: boolean;
};

export function SizeDelta({
  before,
  after,
  targetBytes,
  compact = false,
}: SizeDeltaProps) {
  const { t } = useLocale();
  const percent = reductionPercent(before, after);
  const changed = after < before;
  const greenWidth = changed ? Math.max(3, percent) : 0;

  return (
    <div className={compact ? "" : "rounded-card border border-paper-200 bg-paper-50 px-4 py-3"}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-xs text-paper-600">{t("Sebelum", "Before")}</span>
        <span className="num text-[13px] text-paper-800">{formatBytes(before)}</span>
      </div>

      <div
        className="relative mt-2 h-0.5 w-full overflow-hidden rounded-full bg-paper-200"
        aria-hidden="true"
      >
        <div
          className="h-full origin-left rounded-full bg-accent-500 transition-transform duration-300 ease-utilo"
          style={{ transform: `scaleX(${greenWidth / 100})` }}
        />
        {!changed ? (
          <div className="absolute inset-0 rounded-full bg-paper-300" />
        ) : null}
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-3">
        <span className="text-xs text-paper-600">{t("Sesudah", "After")}</span>
        <span className="num text-[13px] font-medium text-paper-900">
          {formatBytes(after)}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        {changed ? (
          <span className="num text-[11px] tracking-wide text-accent-700">
            {t(`${Math.round(percent)}% lebih kecil`, `${Math.round(percent)}% smaller`)}
          </span>
        ) : (
          <span className="num text-[11px] tracking-wide text-paper-600">
            {t("Tidak berubah", "Unchanged")}
          </span>
        )}
        {targetBytes ? (
          <span className="num text-[11px] text-paper-500">
            {t(`target ${formatBytes(targetBytes)}`, `target ${formatBytes(targetBytes)}`)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
