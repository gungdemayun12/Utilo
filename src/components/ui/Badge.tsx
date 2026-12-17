import type { ReactNode } from "react";

type BadgeProps = {
  children: ReactNode;
  tone?: "neutral" | "accent" | "warning" | "success" | "danger";
};

const TONES = {
  neutral: "border-paper-300 bg-paper-100 text-paper-700",
  accent: "border-accent-200 bg-accent-50 text-accent-700",
  warning: "border-warning-500/30 bg-warning-50 text-warning-500",
  success: "border-success-500/30 bg-success-50 text-success-500",
  danger: "border-danger-500/30 bg-danger-50 text-danger-500",
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[11px] leading-4 tracking-wide ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
