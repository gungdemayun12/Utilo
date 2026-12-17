import { getActiveLocale } from "../i18n/locale";

const NUMBER_FORMATS = {
  id: new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 }),
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }),
};

const COUNT_FORMATS = {
  id: new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
};

export function formatBytes(bytes: number): string {
  const locale = getActiveLocale();
  const numberFormat = NUMBER_FORMATS[locale];
  const countFormat = COUNT_FORMATS[locale];

  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${countFormat.format(Math.round(bytes))} B`;

  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value = value / 1024;
    unit += 1;
  }

  const rounded =
    value >= 10 ? countFormat.format(Math.round(value)) : numberFormat.format(value);

  return `${rounded} ${units[unit]}`;
}

export function formatCount(value: number): string {
  return COUNT_FORMATS[getActiveLocale()].format(value);
}

export function formatPercent(value: number): string {
  return `${COUNT_FORMATS[getActiveLocale()].format(Math.max(0, Math.min(100, Math.round(value))))}%`;
}

export function reductionPercent(before: number, after: number): number {
  if (!Number.isFinite(before) || before <= 0) return 0;
  return Math.max(0, Math.round(((before - after) / before) * 100));
}
