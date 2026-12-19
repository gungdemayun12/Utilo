import { FileUp, Images } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { useLocale } from "../../contexts/LocaleContext";

type DropzoneProps = {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  title: string;
  hint: string;
  buttonLabel: string;
  icon?: "file" | "image";
  compact?: boolean;
};

export function Dropzone({
  accept,
  multiple = false,
  onFiles,
  disabled = false,
  title,
  hint,
  buttonLabel,
  icon = "file",
  compact = false,
}: DropzoneProps) {
  const { t } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const Icon = icon === "image" ? Images : FileUp;

  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    if (disabled) return;
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(files);
  }

  return (
    <label
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={[
        "block cursor-pointer rounded-card border-2 border-dashed text-center transition-colors duration-150",
        compact ? "px-5 py-6" : "px-6 py-8 md:px-8 md:py-10",
        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
        dragging
          ? "border-accent-500 bg-accent-50"
          : "border-paper-500 bg-surface hover:border-accent-500 hover:bg-accent-50/50",
        disabled ? "cursor-not-allowed opacity-60 hover:border-paper-500" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-disabled={disabled}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-paper-200 bg-paper-50">
        <Icon className="h-5 w-5 text-accent-700" aria-hidden="true" />
      </span>
      <span className="mt-3 block text-base font-medium text-paper-900">
        {dragging ? t("Lepas file di sini", "Drop file here") : title}
      </span>
      <span className="mt-1 block text-sm text-paper-600">{hint}</span>
      <span className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-paper-500 bg-paper-50 px-4 text-sm font-medium text-paper-900 transition-colors duration-150 hover:bg-paper-100">
        {buttonLabel}
      </span>
    </label>
  );
}
