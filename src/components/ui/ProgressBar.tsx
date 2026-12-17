import { clampProgress } from "../../lib/types";

type ProgressBarProps = {
  value: number;
  label: string;
  detail?: string;
};

export function ProgressBar({ value, label, detail }: ProgressBarProps) {
  const safeValue = clampProgress(value);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-sm font-medium text-paper-900">{label}</span>
        <span className="num text-xs text-paper-600">{safeValue}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeValue}
        className="mt-2 h-1 overflow-hidden rounded-full bg-paper-200"
      >
        <div
          className="h-full origin-left rounded-full bg-accent-500 transition-transform duration-200 ease-utilo"
          style={{ transform: `scaleX(${safeValue / 100})` }}
        />
      </div>
      {detail ? (
        <p className="num mt-2 text-xs text-paper-600" aria-live="polite">
          {detail}
        </p>
      ) : null}
    </div>
  );
}
