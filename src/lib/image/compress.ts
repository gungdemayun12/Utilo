import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage, drawResized, fitDimensions } from "./decode";
import {
  canvasToBlob,
  extensionForMime,
  resolveMimeType,
  type OutputFormat,
} from "./encode";

export type CompressImageOptions = {
  targetBytes?: number;
  maxDimension?: number;
  format: OutputFormat;
  quality: number;
  signal?: AbortSignal;
};

export type CompressedImage = {
  blob: Blob;
  mime: string;
  extension: string;
  width: number;
  height: number;
  targetMet: boolean | undefined;
  /** True when re-encoding could not beat the original, so the original bytes are returned. */
  usedOriginal: boolean;
};

const QUALITY_STEPS = [0.9, 0.82, 0.72, 0.62, 0.52, 0.42, 0.32, 0.24, 0.16];

export function validateCompressionTarget(
  targetBytes: number | undefined,
  inputBytes: number,
): void {
  if (targetBytes === undefined) return;
  if (!Number.isFinite(targetBytes) || targetBytes <= 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Target ukuran kompresi harus lebih dari 0 byte.",
        "Compression target size must be greater than 0 bytes.",
      ),
    );
  }
  if (targetBytes >= inputBytes) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Target ukuran harus lebih kecil dari ukuran file asli.",
        "Target size must be smaller than the original file size.",
      ),
    );
  }
}

export async function compressImage(
  file: File,
  options: CompressImageOptions,
  onProgress: ProgressFn,
): Promise<CompressedImage> {
  const { targetBytes, maxDimension, quality, signal } = options;
  validateCompressionTarget(targetBytes, file.size);
  const decoded = await decodeImage(file);

  try {
    const mime = resolveMimeType(options.format, file.type);
    const background = mime === "image/jpeg" ? "#ffffff" : null;
    const initial = fitDimensions(decoded.width, decoded.height, maxDimension);
    let width = initial.width;
    let height = initial.height;

    // A re-encode is only allowed to be bigger than the source when the user
    // actually asked for a different format. When the format stays the same this
    // is a pure compression, so we must never return a larger file than the input.
    const keepFormat = mime === file.type;

    const finalize = (
      blob: Blob,
      outWidth: number,
      outHeight: number,
    ): CompressedImage => {
      if (keepFormat && blob.size >= file.size) {
        return {
          blob: file,
          mime,
          extension: extensionForMime(mime),
          width: decoded.width,
          height: decoded.height,
          targetMet: targetBytes ? file.size <= targetBytes : undefined,
          usedOriginal: true,
        };
      }

      return {
        blob,
        mime,
        extension: extensionForMime(mime),
        width: outWidth,
        height: outHeight,
        targetMet: targetBytes ? blob.size <= targetBytes : undefined,
        usedOriginal: false,
      };
    };

    const dimensionStages = targetBytes ? 4 : 1;
    const qualities =
      mime === "image/png"
        ? [1]
        : targetBytes
          ? QUALITY_STEPS
          : [Math.min(0.95, Math.max(0.3, quality))];

    let best: Blob | null = null;
    let bestWidth = width;
    let bestHeight = height;
    let attempts = 0;
    const totalSteps = Math.max(1, dimensionStages * qualities.length);

    for (let stage = 0; stage < dimensionStages; stage += 1) {
      for (const qualityStep of qualities) {
        ensureNotAborted(signal);
        attempts += 1;

        const canvas = drawResized(
          decoded.source,
          decoded.width,
          decoded.height,
          width,
          height,
          background,
        );

        const blob = await canvasToBlob(
          canvas,
          mime,
          mime === "image/png" ? undefined : qualityStep,
        );

        canvas.width = 1;
        canvas.height = 1;

        if (!best || blob.size < best.size) {
          best = blob;
          bestWidth = width;
          bestHeight = height;
        }

        onProgress({
          value: (attempts / totalSteps) * 100,
          label: targetBytes
            ? tPick(
                `Mencari ukuran terkecil, percobaan ${attempts}`,
                `Finding smallest size, attempt ${attempts}`,
              )
            : tPick("Mengompres gambar...", "Compressing image..."),
        });

        if (
          targetBytes &&
          blob.size <= targetBytes &&
          (!keepFormat || blob.size < file.size)
        ) {
          return finalize(blob, width, height);
        }

        if (mime === "image/png") break;
      }

      width = Math.max(1, Math.round(width * 0.85));
      height = Math.max(1, Math.round(height * 0.85));
    }

    if (!best) throw new AppError("UTI-016");

    return finalize(best, bestWidth, bestHeight);
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}
