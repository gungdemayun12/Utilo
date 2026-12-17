import { Check } from "lucide-react";
import { useLocale } from "../../contexts/LocaleContext";
import type { PageThumb } from "../../lib/types";

type PageThumbnailGridProps = {
  thumbs: PageThumb[];
  selected?: Set<number>;
  onToggle?: (pageNumber: number) => void;
  label: string;
};

export function PageThumbnailGrid({
  thumbs,
  selected,
  onToggle,
  label,
}: PageThumbnailGridProps) {
  const { t } = useLocale();
  if (thumbs.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-paper-900">{label}</h3>
        {selected ? (
          <span className="num text-xs text-paper-600">
            {t(
              `${selected.size} dari ${thumbs.length} dipilih`,
              `${selected.size} of ${thumbs.length} selected`,
            )}
          </span>
        ) : null}
      </div>
      <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto rounded-card border border-paper-200 bg-paper-50 p-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
        {thumbs.map((thumb) => {
          const isSelected = selected?.has(thumb.pageNumber) ?? false;
          const content = (
            <>
              <span className="relative block w-full overflow-hidden rounded-[4px] border border-paper-200 bg-white">
                <img
                  src={thumb.dataUrl}
                  alt={t(`Halaman ${thumb.pageNumber}`, `Page ${thumb.pageNumber}`)}
                  width={thumb.width}
                  height={thumb.height}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full"
                />
                {isSelected ? (
                  <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-[4px] bg-accent-solid text-white">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
              <span className="num mt-1 block text-center text-[11px] text-paper-600">
                {thumb.pageNumber}
              </span>
            </>
          );

          if (onToggle) {
            return (
              <button
                key={thumb.pageNumber}
                type="button"
                aria-pressed={isSelected}
                aria-label={t(
                  `Halaman ${thumb.pageNumber}${isSelected ? ", dipilih" : ""}`,
                  `Page ${thumb.pageNumber}${isSelected ? ", selected" : ""}`,
                )}
                onClick={() => onToggle(thumb.pageNumber)}
                className={[
                  "cursor-pointer rounded-[6px] p-1 transition-colors duration-150",
                  isSelected
                    ? "bg-accent-50 ring-2 ring-accent-500"
                    : "hover:bg-paper-100",
                ].join(" ")}
              >
                {content}
              </button>
            );
          }

          return (
            <div key={thumb.pageNumber} className="p-1">
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
