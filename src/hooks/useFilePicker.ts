import { useCallback, useEffect, useRef, useState } from "react";
import { AppError, mapError } from "../lib/errors/AppError";
import { revokeSourcePreview } from "../lib/files/source";
import { tPick } from "../lib/i18n/locale";
import type { JobStatus } from "../lib/types";
import type { SourceFile } from "../lib/validation/files";

type SourceBuilder = (file: File) => Promise<SourceFile>;

type UseFilePickerOptions = {
  multiple: boolean;
  maxFiles: number;
  build: SourceBuilder;
  onAdded?: (file: SourceFile) => void;
};

export function useFilePicker({
  multiple,
  maxFiles,
  build,
  onAdded,
}: UseFilePickerOptions) {
  const [files, setFiles] = useState<SourceFile[]>([]);
  const [errors, setErrors] = useState<AppError[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [status, setStatus] = useState<JobStatus>("idle");
  const filesRef = useRef<SourceFile[]>([]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach(revokeSourcePreview);
    };
  }, []);

  const clearErrors = useCallback(() => setErrors([]), []);

  const addFiles = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;

      clearErrors();
      setIsReading(true);
      setStatus("reading");

      const accepted: SourceFile[] = [];
      const found: AppError[] = [];
      const available = Math.max(0, maxFiles - filesRef.current.length);
      const selected = multiple ? incoming.slice(0, available) : incoming.slice(0, 1);

      if (multiple && incoming.length > available) {
        found.push(
          new AppError(
            "UTI-006",
            available === 0
              ? tPick(
                  `Maksimal ${maxFiles} file sekali proses.`,
                  `Maximum of ${maxFiles} files per batch.`,
                )
              : tPick(
                  `Hanya ${available} file ditambahkan. Maksimal ${maxFiles} file.`,
                  `Only ${available} files added. Maximum is ${maxFiles} files.`,
                ),
          ),
        );
      }

      for (const file of selected) {
        try {
          const source = await build(file);
          accepted.push(source);
          onAdded?.(source);
        } catch (error) {
          found.push(mapError(error));
        }
      }

      if (accepted.length > 0) {
        setFiles((current) => {
          const next = multiple ? [...current, ...accepted] : accepted;
          filesRef.current = next;
          return next;
        });
        setStatus("ready");
      } else {
        setStatus(filesRef.current.length > 0 ? "ready" : "idle");
      }

      setErrors(found);
      setIsReading(false);
    },
    [build, clearErrors, maxFiles, multiple, onAdded],
  );

  const removeFile = useCallback((id: string) => {
    setFiles((current) => {
      const target = current.find((file) => file.id === id);
      if (target) revokeSourcePreview(target);
      const next = current.filter((file) => file.id !== id);
      filesRef.current = next;
      return next;
    });
    setStatus((current) =>
      current === "done" ? "ready" : current === "processing" ? current : "ready",
    );
  }, []);

  const moveFile = useCallback((id: string, direction: "up" | "down") => {
    setFiles((current) => {
      const index = current.findIndex((file) => file.id === id);
      if (index < 0) return current;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      filesRef.current = next;
      return next;
    });
  }, []);

  const replaceFiles = useCallback((next: SourceFile[]) => {
    filesRef.current = next;
    setFiles(next);
    setStatus(next.length > 0 ? "ready" : "idle");
  }, []);

  const reset = useCallback(() => {
    filesRef.current.forEach(revokeSourcePreview);
    filesRef.current = [];
    setFiles([]);
    setErrors([]);
    setStatus("idle");
    setIsReading(false);
  }, []);

  return {
    files,
    errors,
    isReading,
    status,
    setStatus,
    addFiles,
    removeFile,
    moveFile,
    replaceFiles,
    reset,
    clearErrors,
  };
}

export type FilePicker = ReturnType<typeof useFilePicker>;
