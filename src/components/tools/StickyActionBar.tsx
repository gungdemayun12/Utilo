import { LoaderCircle, SlidersHorizontal } from "lucide-react";
import { useEffect } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import {
  closeWorkbenchSheet,
  openWorkbenchSheet,
  registerWorkbenchStickyBar,
  useWorkbenchSheetState,
} from "./workbenchSheet";

type StickyActionBarProps = {
  countLabel: string;
  buttonLabel: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  onSettings?: () => void;
  settingsOpen?: boolean;
  settingsLabel?: string;
};

export function StickyActionBar({
  countLabel,
  buttonLabel,
  onClick,
  disabled,
  loading,
  onSettings,
  settingsOpen,
  settingsLabel,
}: StickyActionBarProps) {
  const { t } = useLocale();
  const sheet = useWorkbenchSheetState();

  useEffect(() => registerWorkbenchStickyBar(), []);

  const expanded = settingsOpen ?? sheet.open;

  const handleSettings = () => {
    if (onSettings) {
      onSettings();
      return;
    }
    if (expanded) {
      closeWorkbenchSheet();
    } else {
      openWorkbenchSheet();
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-paper-300 bg-paper-50 px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:hidden">
      <div className="mx-auto flex max-w-[1120px] items-center gap-2.5">
        <p className="min-w-0 flex-1 truncate text-xs text-paper-600">
          {countLabel}
        </p>
        <button
          type="button"
          onClick={handleSettings}
          aria-expanded={expanded}
          aria-controls="workbench-settings-sheet"
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control border border-paper-500 bg-surface px-3.5 text-sm font-medium text-paper-800 transition-colors duration-150 hover:bg-paper-100 active:bg-paper-200"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {settingsLabel ?? t("Pengaturan", "Settings")}
        </button>
        <button
          type="button"
          onClick={onClick}
          disabled={disabled || loading}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-control bg-accent-solid px-4 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active disabled:cursor-not-allowed disabled:opacity-55"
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
