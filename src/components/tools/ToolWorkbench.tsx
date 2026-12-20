import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import { useResultReveal } from "../../hooks/useResultReveal";
import {
  closeWorkbenchSheet,
  openWorkbenchSheet,
  resetWorkbenchSheet,
  useWorkbenchSheetState,
} from "./workbenchSheet";

function isElementVisible(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  if (rect.width < 40 || rect.height < 30) return false;
  const style = window.getComputedStyle(element);
  return style.display !== "none" && style.visibility !== "hidden";
}

function findPreview(root: HTMLElement | null) {
  if (!root) return null;

  const explicit = root.querySelector<HTMLElement>("[data-workbench-preview]");
  if (explicit) return explicit;

  const media = Array.from(
    root.querySelectorAll<HTMLElement>("canvas, iframe, video, img, table"),
  ).find((element) => {
    if (element.closest("button, a, label, summary")) return false;
    if (!isElementVisible(element)) return false;
    const rect = element.getBoundingClientRect();
    if (element.tagName === "TABLE" || element.tagName === "IFRAME") {
      return rect.width >= 200 && rect.height >= 100;
    }
    return rect.width >= 120 && rect.height >= 80;
  });
  if (media) {
    const card =
      media.closest<HTMLElement>(".rounded-panel, section") ??
      media.parentElement;
    if (card && root.contains(card)) return card;
  }

  const cards = Array.from(root.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && isElementVisible(child),
  );
  const previewText = /(pratinjau|preview|hasil|output|result)/i;
  const textMatch = cards.find((card) =>
    previewText.test((card.textContent ?? "").replace(/\s+/g, " ").slice(0, 140)),
  );
  if (textMatch) return textMatch;

  return cards[0] ?? root;
}

type ToolWorkbenchProps = {
  main: ReactNode;
  aside: ReactNode;
  result?: ReactNode;
};

export function ToolWorkbench({ main, aside, result }: ToolWorkbenchProps) {
  const { t } = useLocale();
  const resultRef = useResultReveal<HTMLDivElement>(Boolean(result));
  const mainRef = useRef<HTMLDivElement>(null);
  const { open: sheetOpen, stickyCount } = useWorkbenchSheetState();

  useEffect(() => {
    resetWorkbenchSheet();
    return () => {
      resetWorkbenchSheet();
    };
  }, []);

  const hasResult = Boolean(result);
  const prevHasResult = useRef(hasResult);
  useEffect(() => {
    if (hasResult && !prevHasResult.current) closeWorkbenchSheet();
    prevHasResult.current = hasResult;
  }, [hasResult]);

  useEffect(() => {
    if (!sheetOpen) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;

    root.classList.add("workbench-sheet-open");
    root.style.overflow = "hidden";

    let frame2 = 0;
    const alignPreview = () => {
      const preview = findPreview(mainRef.current);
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
  }, [sheetOpen]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div
          ref={mainRef}
          className="workbench-main min-w-0 space-y-4 lg:col-span-7"
        >
          {main}
        </div>
        <aside className="min-w-0 lg:col-span-5">
          {sheetOpen ? (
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
            data-open={sheetOpen ? "true" : "false"}
            className={[
              "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 max-lg:flex max-lg:max-h-[58vh] max-lg:flex-col max-lg:overflow-hidden max-lg:rounded-b-none max-lg:rounded-t-[24px] max-lg:border-x-0 max-lg:border-b-0 max-lg:p-0 max-lg:shadow-dialog max-lg:transition-[transform,visibility] max-lg:duration-200 max-lg:ease-utilo",
              "rounded-panel border border-paper-200 bg-surface shadow-card lg:sticky lg:top-20 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:overscroll-contain lg:p-5",
              sheetOpen
                ? "max-lg:visible max-lg:translate-y-0"
                : "max-lg:invisible max-lg:translate-y-full",
            ].join(" ")}
          >
            <div className="mb-4 hidden items-center gap-2 border-b border-paper-200 pb-3 lg:flex">
              <SlidersHorizontal
                className="h-4 w-4 text-accent-700"
                aria-hidden="true"
              />
              <h2 className="text-sm font-medium text-paper-900">
                {t("Pengaturan", "Settings")}
              </h2>
            </div>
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
                "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 md:px-5 md:pt-5 lg:flex-none lg:overflow-visible lg:p-0",
                stickyCount > 0
                  ? "pb-[calc(85px+env(safe-area-inset-bottom))]"
                  : "pb-[calc(16px+env(safe-area-inset-bottom))] md:pb-[calc(20px+env(safe-area-inset-bottom))]",
              ].join(" ")}
            >
              {aside}
            </div>
          </div>
        </aside>
      </div>
      {result ? (
        <div ref={resultRef} className="mt-6 scroll-mt-20 md:scroll-mt-24">
          {result}
        </div>
      ) : null}
      {!sheetOpen && stickyCount === 0 ? (
        <button
          type="button"
          onClick={openWorkbenchSheet}
          aria-expanded={sheetOpen}
          aria-controls="workbench-settings-sheet"
          className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 z-30 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-paper-500 bg-surface px-4 text-sm font-medium text-paper-900 shadow-dialog transition-colors duration-150 hover:bg-paper-100 active:bg-paper-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {t("Pengaturan", "Settings")}
        </button>
      ) : null}
    </div>
  );
}

export function SummaryList({
  items,
  label,
}: {
  items: { label: string; value: string; title?: string }[];
  label?: string;
}) {
  const { t } = useLocale();
  const heading = label ?? t("Ringkasan", "Summary");

  return (
    <div>
      <h2 className="text-sm font-medium text-paper-900">{heading}</h2>
      <dl className="mt-3 space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-baseline justify-between gap-3">
            <dt className="shrink-0 text-xs text-paper-600">{item.label}</dt>
            <dd
              className="num truncate text-right text-[12px] text-paper-800"
              title={item.title ?? item.value}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function AsideBlock({
  children,
  divided = true,
}: {
  children: ReactNode;
  divided?: boolean;
}) {
  return (
    <div className={divided ? "mt-4 border-t border-paper-200 pt-4" : "mt-4"}>
      {children}
    </div>
  );
}

export function WorkbenchNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 text-xs leading-relaxed text-paper-600">{children}</p>
  );
}
