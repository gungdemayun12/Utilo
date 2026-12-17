import { tPick } from "./i18n/locale";

export type ProgressEvent = {
  value: number;
  label: string;
};

export type ProgressFn = (event: ProgressEvent) => void;

export type JobStatus =
  | "idle"
  | "reading"
  | "ready"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

export type ResultFile = {
  name: string;
  blob: Blob;
  beforeBytes?: number;
  afterBytes: number;
  targetBytes?: number;
  targetMet?: boolean;
  note?: string;
};

export type PageThumb = {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
};

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function abortedError(): Error {
  const error = new Error(tPick("Dibatalkan", "Cancelled"));
  error.name = "AbortError";
  return error;
}

export function ensureNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw abortedError();
}
