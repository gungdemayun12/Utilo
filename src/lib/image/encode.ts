import { AppError } from "../errors/AppError";

export type OutputFormat = "original" | "jpeg" | "png" | "webp";

export function resolveMimeType(
  format: OutputFormat,
  originalType: string,
): "image/jpeg" | "image/png" | "image/webp" {
  if (format === "jpeg") return "image/jpeg";
  if (format === "png") return "image/png";
  if (format === "webp") return "image/webp";

  if (originalType === "image/png") return "image/png";
  if (originalType === "image/webp") return "image/webp";
  return "image/jpeg";
}

export function extensionForMime(
  mime: "image/jpeg" | "image/png" | "image/webp",
): "jpg" | "png" | "webp" {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new AppError("UTI-016"));
      },
      mime,
      quality,
    );
  });
}
