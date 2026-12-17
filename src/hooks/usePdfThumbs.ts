import { useEffect, useState } from "react";
import { mapError, type AppError } from "../lib/errors/AppError";
import { renderThumbnails } from "../lib/pdf/pdfjs";
import type { PageThumb } from "../lib/types";
import type { SourceFile } from "../lib/validation/files";

export function usePdfThumbs(file: SourceFile | undefined, maxPages?: number) {
  const [thumbs, setThumbs] = useState<PageThumb[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<AppError | null>(null);

  useEffect(() => {
    if (!file) {
      setThumbs([]);
      setProgress(0);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setThumbs([]);
    setProgress(0);
    setError(null);

    void renderThumbnails(
      file.file,
      (event) => setProgress(event.value),
      controller.signal,
      148,
      maxPages,
    )
      .then((pages) => {
        if (!controller.signal.aborted) {
          setThumbs(pages);
          setProgress(100);
        }
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(mapError(cause));
        }
      });

    return () => controller.abort();
  }, [file, maxPages]);

  return {
    thumbs,
    progress,
    error,
    clearError: () => setError(null),
  };
}
