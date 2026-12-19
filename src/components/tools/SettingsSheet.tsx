import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import {
  closeWorkbenchSheet,
  openWorkbenchSheet,
  resetWorkbenchSheet,
  useWorkbenchSheetState,
} from "./workbenchSheet";

type SettingsSheetProps = {
  children: ReactNode;
  previewSelector: string;
};

export function SettingsSheet({ children, previewSelector }: SettingsSheetProps) {
  const { t } = useLocale();
  const { open, stickyCount } = useWorkbenchSheetState();

  useEffect(() => {
    resetWorkbenchSheet();
    return () => {
      resetWorkbenchSheet();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;

    root.classList.add("workbench-sheet-open");
    root.style.overflow = "hidden";

    let frame2 = 0;
    const alignPreview = () => {
      const preview = document.querySelector<HTMLElement>(previewSelector);
      if (!preview) return;
      const header = document.querySelector<HTMLElement>("header");
      const headerBottom = header
        ? Math.max(0, header.getBoundingClientRect().bottom)
        : 0;
      const offset = Math.max(headerBottom + 8, 16);
      window.scrollBy({
        top: preview.getBoundingClientRect().top - offset,
        left: 0,
        behavior: "instant",
      });
    };
    alignPreview();
    const frame1 = window.requestAnimationFrame(() => {
      alignPreview();
      frame2 = window.requestAnimationFrame(alignPreview);
    });
    const timer = window.setTimeout(alignPreview, 200);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeWorkbenchSheet();
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame1);
      window.cancelAnimationFrame(frame2);
      window.clearTimeout(timer);
      root.classList.remove("workbench-sheet-open");
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, previewSelector]);

  return (
    <>
      {open ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label={t("Tutup pengaturan", "Close settings")}
          onClick={closeWorkbenchSheet}
          className="fixed inset-0 z-40 cursor-default bg-black/45 lg:hidden"
        />
      ) : null}
      <div
        id="workbench-settings-sheet"
        data-open={open ? "true" : "false"}
        className={[
          "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:flex max-lg:max-h-[58vh] max-lg:flex-col max-lg:overflow-hidden max-lg:rounded-b-none max-lg:rounded-t-[24px] max-lg:border-x-0 max-lg:border-b-0 max-lg:p-0 max-lg:shadow-dialog max-lg:transition-[transform,visibility] max-lg:duration-200 max-lg:ease-utilo",
          "rounded-panel border border-paper-200 bg-surface shadow-card lg:contents",
          open
            ? "max-lg:visible max-lg:translate-y-0"
            : "max-lg:invisible max-lg:translate-y-full",
        ].join(" ")}
      >
        <div className="relative flex shrink-0 items-center border-b border-paper-200 bg-surface px-4 pb-2 pt-4 md:px-5 lg:hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-paper-300"
          />
          <h2 className="text-sm font-medium text-paper-900">
            {t("Pengaturan", "Settings")}
          </h2>
          <button
            type="button"
            onClick={closeWorkbenchSheet}
            aria-label={t("Tutup pengaturan", "Close settings")}
            className="ml-auto inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-paper-200 hover:text-paper-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div
          className={[
            "min-h-0 flex-1 overflow-y-auto overscroll-contain bg-paper-50 px-4 pt-4 md:px-5 md:pt-5 max-lg:flex max-lg:flex-col max-lg:gap-4 lg:contents",
            stickyCount > 0
              ? "pb-[calc(85px+env(safe-area-inset-bottom))]"
              : "pb-[calc(16px+env(safe-area-inset-bottom))] md:pb-[calc(20px+env(safe-area-inset-bottom))]",
          ].join(" ")}
        >
          {children}
        </div>
      </div>
    </>
  );
}

export function SettingsFallbackButton() {
  const { t } = useLocale();
  const { open, stickyCount } = useWorkbenchSheetState();

  if (open || stickyCount > 0) return null;

  return (
    <button
      type="button"
      onClick={openWorkbenchSheet}
      aria-expanded={open}
      aria-controls="workbench-settings-sheet"
      className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-30 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-paper-500 bg-surface px-4 text-sm font-medium text-paper-900 shadow-dialog transition-colors duration-150 hover:bg-paper-100 active:bg-paper-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 lg:hidden"
    >
      <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      {t("Pengaturan", "Settings")}
    </button>
  );
}
