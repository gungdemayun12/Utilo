import {
  AlertTriangle,
  Check,
  CircleAlert,
  Info,
} from "lucide-react";
import { forwardRef, type ReactNode } from "react";

type Tone = "info" | "success" | "warning" | "error" | "danger";

type AlertProps = {
  tone?: Tone;
  title: string;
  children?: ReactNode;
  code?: string;
  action?: ReactNode;
};

const ERROR_STYLES = {
  wrapper: "border-danger-500/30 bg-danger-50 text-paper-800",
  icon: (
    <CircleAlert
      className="h-[18px] w-[18px] text-danger-500"
      aria-hidden="true"
    />
  ),
  title: "text-paper-900",
} satisfies { wrapper: string; icon: ReactNode; title: string };

const TONES: Record<
  Tone,
  { wrapper: string; icon: ReactNode; title: string }
> = {
  info: {
    wrapper: "border-paper-300 bg-paper-100 text-paper-800",
    icon: <Info className="h-[18px] w-[18px] text-paper-600" aria-hidden="true" />,
    title: "text-paper-900",
  },
  success: {
    wrapper: "border-success-500/30 bg-success-50 text-paper-800",
    icon: <Check className="h-[18px] w-[18px] text-success-500" aria-hidden="true" />,
    title: "text-paper-900",
  },
  warning: {
    wrapper: "border-warning-500/30 bg-warning-50 text-paper-800",
    icon: (
      <AlertTriangle
        className="h-[18px] w-[18px] text-warning-500"
        aria-hidden="true"
      />
    ),
    title: "text-paper-900",
  },
  error: ERROR_STYLES,
  // "danger" is the historical alias used by several tool pages; same visuals as "error".
  danger: ERROR_STYLES,
};

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { tone = "info", title, children, code, action },
  ref,
) {
  // Defensive lookup: an unknown tone must never crash the page that renders it.
  const styles = TONES[tone] ?? TONES.error;

  return (
    <div
      ref={ref}
      role={tone === "error" || tone === "danger" ? "alert" : "status"}
      tabIndex={-1}
      className={`rounded-card border px-4 py-3 focus:outline-none ${styles.wrapper}`}
    >
      <div className="flex gap-3">
        <span className="mt-0.5 shrink-0">{styles.icon}</span>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-medium ${styles.title}`}>{title}</p>
          {children ? (
            <div className="mt-1 text-sm leading-relaxed text-paper-700">
              {children}
            </div>
          ) : null}
          {action ? <div className="mt-3">{action}</div> : null}
          {code ? (
            <p className="mt-2 font-mono text-[11px] text-paper-500">{code}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
});
