import { useCallback, useRef, useState } from "react";
import { AppError, mapError } from "../lib/errors/AppError";
import { tPick } from "../lib/i18n/locale";
import type { JobStatus, ProgressEvent } from "../lib/types";

type RunTask<T> = (
  signal: AbortSignal,
  report: (event: ProgressEvent) => void,
) => Promise<T>;

type JobState<T> = {
  status: JobStatus;
  progress: ProgressEvent;
  result: T | null;
  error: AppError | null;
};

function initialProgress(): ProgressEvent {
  return {
    value: 0,
    label: tPick("Menyiapkan...", "Preparing..."),
  };
}

export function useJob<T>() {
  const [state, setState] = useState<JobState<T>>(() => ({
    status: "idle",
    progress: initialProgress(),
    result: null,
    error: null,
  }));
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);

  const run = useCallback(async (task: RunTask<T>) => {
    if (busyRef.current) return;
    busyRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    setState({
      status: "processing",
      progress: initialProgress(),
      result: null,
      error: null,
    });

    try {
      const result = await task(controller.signal, (event) => {
        setState((current) =>
          current.status === "processing"
            ? { ...current, progress: event }
            : current,
        );
      });

      setState({
        status: "done",
        progress: { value: 100, label: tPick("Selesai", "Done") },
        result,
        error: null,
      });
    } catch (error) {
      const mapped = mapError(error);

      if (mapped.code === "UTI-011") {
        setState({
          status: "cancelled",
          progress: initialProgress(),
          result: null,
          error: mapped,
        });
      } else {
        setState({
          status: "error",
          progress: initialProgress(),
          result: null,
          error: mapped,
        });
      }
    } finally {
      abortRef.current = null;
      busyRef.current = false;
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    busyRef.current = false;
    setState({
      status: "idle",
      progress: initialProgress(),
      result: null,
      error: null,
    });
  }, []);

  return {
    status: state.status,
    progress: state.progress,
    result: state.result,
    error: state.error,
    isProcessing: state.status === "processing",
    isDone: state.status === "done",
    run,
    cancel,
    reset,
  };
}
