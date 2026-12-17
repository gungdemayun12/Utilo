import { LoaderCircle } from "lucide-react";

type StickyActionBarProps = {
  countLabel: string;
  buttonLabel: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function StickyActionBar({
  countLabel,
  buttonLabel,
  onClick,
  disabled,
  loading,
}: StickyActionBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-paper-300 bg-paper-50 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-[1120px] items-center gap-3">
        <p className="min-w-0 flex-1 truncate text-xs text-paper-600">
          {countLabel}
        </p>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || loading}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control bg-accent-solid px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active disabled:cursor-not-allowed disabled:opacity-55"
        >
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          {buttonLabel}
        </button>
      </div>
    </div>
  );
}
