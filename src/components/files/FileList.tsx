import { ArrowDown, ArrowUp, FileText, Images, Trash2 } from "lucide-react";
import { useLocale } from "../../contexts/LocaleContext";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import type { SourceFile } from "../../lib/validation/files";

type FileRowProps = {
  file: SourceFile;
  index: number;
  total: number;
  onRemove: (id: string) => void;
  onMove?: (id: string, direction: "up" | "down") => void;
  disabled?: boolean;
};

export function FileRow({
  file,
  index,
  total,
  onRemove,
  onMove,
  disabled = false,
}: FileRowProps) {
  const { t } = useLocale();
  const meta =
    file.kind === "pdf"
      ? t(
          `${formatCount(file.pages ?? 0)} halaman`,
          `${formatCount(file.pages ?? 0)} pages`,
        )
      : file.kind === "image"
        ? file.width && file.height
          ? `${formatCount(file.width)} x ${formatCount(file.height)} px`
          : t("Gambar", "Image")
        : file.detail ?? t("Dokumen", "Document");

  return (
    <li className="flex min-h-14 items-center gap-3 px-3 py-2 transition-colors duration-150 hover:bg-paper-100">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-paper-200 bg-paper-100">
        {file.kind === "image" && file.previewUrl ? (
          <img
            src={file.previewUrl}
            alt=""
            width={40}
            height={40}
            className="h-full w-full object-cover"
          />
        ) : file.kind === "image" ? (
          <Images className="h-5 w-5 text-paper-500" aria-hidden="true" />
        ) : (
          <FileText className="h-5 w-5 text-paper-500" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="truncate text-sm font-medium text-paper-900"
          title={file.name}
        >
          {file.name}
        </p>
        <p className="num mt-0.5 truncate text-[11px] text-paper-600">
          {formatBytes(file.size)} / {meta}
        </p>
      </div>

      <div className="flex shrink-0 items-center">
        {onMove ? (
          <>
            <button
              type="button"
              onClick={() => onMove(file.id, "up")}
              disabled={disabled || index === 0}
              aria-label={t(`Naikkan ${file.name}`, `Move ${file.name} up`)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-paper-200 hover:text-paper-900 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onMove(file.id, "down")}
              disabled={disabled || index === total - 1}
              aria-label={t(`Turunkan ${file.name}`, `Move ${file.name} down`)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-paper-200 hover:text-paper-900 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : null}
        <button
          type="button"
          onClick={() => onRemove(file.id)}
          disabled={disabled}
          aria-label={t(`Hapus ${file.name}`, `Remove ${file.name}`)}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-danger-50 hover:text-danger-500 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

type FileListProps = {
  files: SourceFile[];
  onRemove: (id: string) => void;
  onMove?: (id: string, direction: "up" | "down") => void;
  disabled?: boolean;
  label: string;
};

export function FileList({
  files,
  onRemove,
  onMove,
  disabled,
  label,
}: FileListProps) {
  const { t } = useLocale();
  if (files.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-paper-900">{label}</h3>
        <span className="num text-xs text-paper-600">
          {t(`${files.length} file`, `${files.length} files`)}
        </span>
      </div>
      <ul className="divide-y divide-paper-200 overflow-hidden rounded-card border border-paper-200 bg-surface">
        {files.map((file, index) => (
          <FileRow
            key={file.id}
            file={file}
            index={index}
            total={files.length}
            onRemove={onRemove}
            onMove={onMove}
            disabled={disabled}
          />
        ))}
      </ul>
    </div>
  );
}
