import { Download, RotateCcw, Share2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import { downloadBlob, canShareFiles, shareBlob } from "../../lib/fs/download";
import { formatBytes } from "../../lib/format/bytes";
import { providerName } from "../../lib/format/names";
import type { ResultFile } from "../../lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { SizeDelta } from "../files/SizeDelta";

type ResultCardProps = {
  heading?: string;
  result: ResultFile;
  onAgain: () => void;
  onClear: () => void;
  extraActions?: ReactNode;
};

export function ResultCard({
  heading,
  result,
  onAgain,
  onClear,
  extraActions,
}: ResultCardProps) {
  const { t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [shared, setShared] = useState(false);
  const shareable = canShareFiles(result.blob, result.name);
  const before = result.beforeBytes ?? 0;
  const resolvedHeading = heading ?? t("Selesai", "Done");
  const finalName = providerName(result.name);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  async function handleShare() {
    const success = await shareBlob(result.blob, result.name, result.name);
    if (success) {
      setShared(true);
    } else {
      downloadBlob(result.blob, result.name);
    }
  }

  return (
    <section
      aria-labelledby="hasil-selesai"
      className="rounded-panel border border-paper-300 bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              ref={headingRef}
              id="hasil-selesai"
              tabIndex={-1}
              className="font-display text-[28px] leading-none tracking-tight text-paper-900 focus:outline-none"
            >
              {resolvedHeading}
            </h2>
            {result.targetMet === true ? (
              <Badge tone="success">{t("Target tercapai", "Target reached")}</Badge>
            ) : null}
            {result.targetMet === false ? (
              <Badge tone="warning">{t("Target belum tercapai", "Target not reached")}</Badge>
            ) : null}
          </div>
          <p
            className="mt-1 break-all text-sm text-paper-600"
            title={finalName}
          >
            {finalName}
          </p>
        </div>
        <span className="num rounded-[4px] border border-paper-200 bg-paper-50 px-2 py-1 text-[11px] text-paper-600">
          {formatBytes(result.afterBytes)}
        </span>
      </div>

      {before > 0 ? (
        <div className="mt-4">
          <SizeDelta
            before={before}
            after={result.afterBytes}
            targetBytes={result.targetBytes}
          />
        </div>
      ) : null}

      {result.note ? (
        <p className="mt-3 text-sm leading-relaxed text-paper-600">
          {result.note}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          onClick={() => downloadBlob(result.blob, result.name)}
          icon={<Download className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Unduh", "Download")}
        </Button>
        {shareable ? (
          <Button
            variant="secondary"
            onClick={() => void handleShare()}
            icon={<Share2 className="h-4 w-4" aria-hidden="true" />}
          >
            {shared ? t("Dibagikan", "Shared") : t("Bagikan", "Share")}
          </Button>
        ) : null}
        {extraActions}
        <Button
          variant="secondary"
          onClick={onAgain}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Proses lagi", "Process again")}
        </Button>
        <Button
          variant="ghost"
          onClick={onClear}
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Hapus hasil", "Clear result")}
        </Button>
      </div>
    </section>
  );
}

type BatchResultCardProps = {
  results: ResultFile[];
  totalBefore: number;
  onDownload: (result: ResultFile) => void;
  onDownloadAll?: () => void;
  onAgain: () => void;
  onClear: () => void;
};

export function BatchResultCard({
  results,
  totalBefore,
  onDownload,
  onDownloadAll,
  onAgain,
  onClear,
}: BatchResultCardProps) {
  const { t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const totalAfter = results.reduce((sum, item) => sum + item.afterBytes, 0);
  const missed = results.filter((item) => item.targetMet === false).length;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="hasil-batch"
      className="rounded-panel border border-paper-300 bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              id="hasil-batch"
              tabIndex={-1}
              className="font-display text-[28px] leading-none tracking-tight text-paper-900 focus:outline-none"
            >
              {t("Selesai", "Done")}
            </h2>
            <Badge tone="accent">
              {t(`${results.length} file`, `${results.length} files`)}
            </Badge>
            {missed > 0 ? (
              <Badge tone="warning">
                {t(`${missed} belum mencapai target`, `${missed} missed target`)}
              </Badge>
            ) : null}
          </div>
          <p className="mt-1 text-sm text-paper-600">
            {t(
              "Semua hasil siap diunduh. File asli tidak diubah.",
              "All outputs are ready to download. Original files were not changed.",
            )}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <SizeDelta before={totalBefore} after={totalAfter} />
      </div>

      <ul className="mt-4 divide-y divide-paper-200 overflow-hidden rounded-card border border-paper-200">
        {results.map((item) => (
          <li
            key={item.name}
            className="flex flex-wrap items-center justify-between gap-3 px-3 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-paper-900" title={providerName(item.name)}>
                {providerName(item.name)}
              </p>
              <p className="num mt-0.5 text-[11px] text-paper-600">
                {t(
                  `${formatBytes(item.beforeBytes ?? 0)} menjadi ${formatBytes(item.afterBytes)}`,
                  `${formatBytes(item.beforeBytes ?? 0)} to ${formatBytes(item.afterBytes)}`,
                )}
                {item.targetMet === false
                  ? t(" / target belum tercapai", " / target not reached")
                  : ""}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => onDownload(item)}
              aria-label={t(`Unduh ${providerName(item.name)}`, `Download ${providerName(item.name)}`)}
              icon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              {t("Unduh", "Download")}
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-2">
        {onDownloadAll ? (
          <Button onClick={onDownloadAll}>
            {t("Unduh semua (ZIP)", "Download all (ZIP)")}
          </Button>
        ) : null}
        <Button
          variant="secondary"
          onClick={onAgain}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Proses lagi", "Process again")}
        </Button>
        <Button
          variant="ghost"
          onClick={onClear}
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Hapus hasil", "Clear result")}
        </Button>
      </div>
    </section>
  );
}

export type MultiResultItem = {
  name: string;
  blob: Blob;
  meta?: string;
};

type MultiResultCardProps = {
  heading?: string;
  description?: string;
  note?: string;
  items: MultiResultItem[];
  onDownload: (item: MultiResultItem) => void;
  onDownloadAll?: () => void;
  downloadAllLabel?: string;
  onAgain: () => void;
  onClear: () => void;
};

export function MultiResultCard({
  heading,
  description,
  note,
  items,
  onDownload,
  onDownloadAll,
  downloadAllLabel,
  onAgain,
  onClear,
}: MultiResultCardProps) {
  const { t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const totalBytes = items.reduce((sum, item) => sum + item.blob.size, 0);
  const resolvedHeading = heading ?? t("Selesai", "Done");
  const resolvedDownloadAll = downloadAllLabel ?? t("Unduh semua (ZIP)", "Download all (ZIP)");

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      aria-labelledby="hasil-banyak"
      className="rounded-panel border border-paper-300 bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              id="hasil-banyak"
              tabIndex={-1}
              className="font-display text-[28px] leading-none tracking-tight text-paper-900 focus:outline-none"
            >
              {resolvedHeading}
            </h2>
            <Badge tone="accent">
              {t(`${items.length} file`, `${items.length} files`)}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-paper-600">
            {description ??
              t(
                "Semua hasil siap diunduh. File asli tidak diubah.",
                "All outputs are ready to download. Original files were not changed.",
              )}
          </p>
        </div>
        <span className="num rounded-[4px] border border-paper-200 bg-paper-50 px-2 py-1 text-[11px] text-paper-600">
          {formatBytes(totalBytes)}
        </span>
      </div>

      {note ? (
        <p className="mt-3 text-sm leading-relaxed text-paper-600">{note}</p>
      ) : null}

      <ul className="mt-4 divide-y divide-paper-200 overflow-hidden rounded-card border border-paper-200">
        {items.map((item) => (
          <li
            key={item.name}
            className="flex flex-wrap items-center justify-between gap-3 px-3 py-3"
          >
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-medium text-paper-900"
                title={providerName(item.name)}
              >
                {providerName(item.name)}
              </p>
              <p className="num mt-0.5 text-[11px] text-paper-600">
                {item.meta ? `${item.meta} / ` : ""}
                {formatBytes(item.blob.size)}
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => onDownload(item)}
              aria-label={t(`Unduh ${providerName(item.name)}`, `Download ${providerName(item.name)}`)}
              icon={<Download className="h-4 w-4" aria-hidden="true" />}
            >
              {t("Unduh", "Download")}
            </Button>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap gap-2">
        {onDownloadAll ? (
          <Button onClick={onDownloadAll}>{resolvedDownloadAll}</Button>
        ) : null}
        <Button
          variant="secondary"
          onClick={onAgain}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Proses lagi", "Process again")}
        </Button>
        <Button
          variant="ghost"
          onClick={onClear}
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Hapus hasil", "Clear result")}
        </Button>
      </div>
    </section>
  );
}
