import type { ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import { useResultReveal } from "../../hooks/useResultReveal";

type ToolWorkbenchProps = {
  main: ReactNode;
  aside: ReactNode;
  result?: ReactNode;
};

export function ToolWorkbench({ main, aside, result }: ToolWorkbenchProps) {
  const resultRef = useResultReveal<HTMLDivElement>(Boolean(result));

  return (
    <div>
      <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 space-y-4 lg:col-span-7">{main}</div>
        <aside className="min-w-0 lg:col-span-5">
          <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
            {aside}
          </div>
        </aside>
      </div>
      {result ? (
        <div ref={resultRef} className="mt-6 scroll-mt-20 md:scroll-mt-24">
          {result}
        </div>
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
