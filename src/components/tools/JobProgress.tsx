import { X } from "lucide-react";
import { useLocale } from "../../contexts/LocaleContext";
import { ProgressBar } from "../ui/ProgressBar";

type JobProgressProps = {
  value: number;
  label: string;
  detail?: string;
  onCancel: () => void;
};

export function JobProgress({ value, label, detail, onCancel }: JobProgressProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-card border border-paper-200 bg-paper-50 p-4">
      <ProgressBar value={value} label={label} detail={detail} />
      <button
        type="button"
        onClick={onCancel}
        className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-3 text-sm font-medium text-danger-500 transition-colors duration-150 hover:bg-danger-50"
      >
        <X className="h-4 w-4" aria-hidden="true" />
        {t("Batalkan", "Cancel")}
      </button>
    </div>
  );
}
