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

export type ResizedImage = {
  blob: Blob;
  mime: string;
  extension: string;
  width: number;
  height: number;
};

export async function resizeImageFile(
  file: File,
  options: {
    maxDimension?: number;
    format: OutputFormat;
    quality: number;
    signal?: AbortSignal;
  },
  onProgress: ProgressFn,
): Promise<ResizedImage> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(options.signal);
    onProgress({ value: 30, label: tPick("Membaca gambar...", "Reading image...") });

    const mime = resolveMimeType(options.format, file.type);
    const target = fitDimensions(decoded.width, decoded.height, options.maxDimension);

    const canvas = drawResized(
      decoded.source,
      decoded.width,
      decoded.height,
      target.width,
      target.height,
      mime === "image/jpeg" ? "#ffffff" : null,
    );

    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/png" ? undefined : Math.min(0.95, Math.max(0.3, options.quality)),
    );

    canvas.width = 1;
    canvas.height = 1;

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      mime,
      extension: extensionForMime(mime),
      width: target.width,
      height: target.height,
    };
  } catch (error) {
    if (options.signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}

export type ImageRotation = 0 | 90 | 180 | 270;

export async function rotateImageFile(
  file: File,
  options: {
    rotation: ImageRotation;
    flipHorizontal: boolean;
    flipVertical: boolean;
    format: OutputFormat;
    quality: number;
    signal?: AbortSignal;
  },
  onProgress: ProgressFn,
): Promise<ResizedImage> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(options.signal);
    onProgress({ value: 30, label: tPick("Membaca gambar...", "Reading image...") });

    const quarterTurn = options.rotation === 90 || options.rotation === 270;
    const width = quarterTurn ? decoded.height : decoded.width;
    const height = quarterTurn ? decoded.width : decoded.height;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) throw new AppError("UTI-016");

    const mime = resolveMimeType(options.format, file.type);
    if (mime === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.translate(width / 2, height / 2);
    context.scale(
      options.flipHorizontal ? -1 : 1,
      options.flipVertical ? -1 : 1,
    );
    context.rotate((options.rotation * Math.PI) / 180);
    context.drawImage(
      decoded.source,
      -decoded.width / 2,
      -decoded.height / 2,
      decoded.width,
      decoded.height,
    );

    onProgress({ value: 70, label: tPick("Menyimpan gambar...", "Saving image...") });
    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/png" ? undefined : Math.min(0.95, Math.max(0.3, options.quality)),
    );
    canvas.width = 1;
    canvas.height = 1;
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      mime,
      extension: extensionForMime(mime),
      width,
      height,
    };
  } catch (error) {
    if (options.signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}

export type PhotoPresetId = "2x3" | "3x4" | "4x6";

export type PhotoPreset = {
  id: PhotoPresetId;
  label: string;
  widthCm: number;
  heightCm: number;
};

export const PHOTO_PRESETS: PhotoPreset[] = [
  { id: "2x3", label: "2 x 3 cm", widthCm: 2, heightCm: 3 },
  { id: "3x4", label: "3 x 4 cm", widthCm: 3, heightCm: 4 },
  { id: "4x6", label: "4 x 6 cm", widthCm: 4, heightCm: 6 },
];

export const PHOTO_DPI = 300;

export function photoPixelSize(preset: PhotoPreset): {
  width: number;
  height: number;
} {
  return {
    width: Math.round((preset.widthCm / 2.54) * PHOTO_DPI),
    height: Math.round((preset.heightCm / 2.54) * PHOTO_DPI),
  };
}

export type PhotoCropSettings = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

type CropRect = {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

function cropRectForRatio(
  sourceWidth: number,
  sourceHeight: number,
  ratio: number,
  settings: PhotoCropSettings,
): CropRect {
  const zoom = Math.min(3, Math.max(1, settings.zoom));
  const offsetX = Math.min(100, Math.max(0, settings.offsetX)) / 100;
  const offsetY = Math.min(100, Math.max(0, settings.offsetY)) / 100;

  let width: number;
  let height: number;

  if (sourceWidth / sourceHeight > ratio) {
    height = sourceHeight / zoom;
    width = height * ratio;
  } else {
    width = sourceWidth / zoom;
    height = width / ratio;
  }

  width = Math.min(sourceWidth, width);
  height = Math.min(sourceHeight, height);

  const centerX = sourceWidth * offsetX;
  const centerY = sourceHeight * offsetY;

  const sx = Math.min(sourceWidth - width, Math.max(0, centerX - width / 2));
  const sy = Math.min(sourceHeight - height, Math.max(0, centerY - height / 2));

  return { sx, sy, sw: width, sh: height };
}

function cropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  settings: PhotoCropSettings,
): CropRect {
  return cropRectForRatio(
    sourceWidth,
    sourceHeight,
    targetWidth / targetHeight,
    settings,
  );
}

export function drawPhotoCrop(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  preset: PhotoPreset,
  settings: PhotoCropSettings,
  canvasWidth: number,
): void {
  const target = photoPixelSize(preset);
  const outputHeight = Math.round((canvasWidth * target.height) / target.width);

  canvas.width = Math.max(1, Math.round(canvasWidth));
  canvas.height = Math.max(1, outputHeight);

  const context = canvas.getContext("2d");
  if (!context) throw new AppError("UTI-016");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";

  const crop = cropRect(sourceWidth, sourceHeight, target.width, target.height, settings);
  context.drawImage(
    source,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    0,
    0,
    canvas.width,
    canvas.height,
  );
}

export async function createPhotoFile(
  file: File,
  preset: PhotoPreset,
  settings: PhotoCropSettings,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<ResizedImage> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(signal);
    onProgress({ value: 30, label: tPick("Membaca foto...", "Reading photo...") });

    const target = photoPixelSize(preset);
    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;

    const context = canvas.getContext("2d");
    if (!context) throw new AppError("UTI-016");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    const crop = cropRect(decoded.width, decoded.height, target.width, target.height, settings);
    context.drawImage(
      decoded.source,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      target.width,
      target.height,
    );

    onProgress({ value: 70, label: tPick("Menyiapkan foto...", "Preparing photo...") });
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    canvas.width = 1;
    canvas.height = 1;
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      mime: "image/jpeg",
      extension: "jpg",
      width: target.width,
      height: target.height,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}

export type CropRatioId = "free" | "1:1" | "4:3" | "3:4" | "16:9" | "9:16";

export type CropRatioPreset = {
  id: CropRatioId;
  label: string;
  ratio: number | null;
};

export const CROP_RATIOS: CropRatioPreset[] = [
  { id: "free", label: "Bebas", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:3", label: "4:3", ratio: 4 / 3 },
  { id: "3:4", label: "3:4", ratio: 3 / 4 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
  { id: "9:16", label: "9:16", ratio: 9 / 16 },
];

export function cropRatioValue(id: CropRatioId): number | null {
  return CROP_RATIOS.find((item) => item.id === id)?.ratio ?? null;
}

function cropForRatio(
  sourceWidth: number,
  sourceHeight: number,
  ratio: number | null,
  settings: PhotoCropSettings,
): { rect: CropRect; ratio: number } {
  const effective = ratio && ratio > 0 ? ratio : sourceWidth / sourceHeight;
  return {
    rect: cropRectForRatio(sourceWidth, sourceHeight, effective, settings),
    ratio: effective,
  };
}

export function cropOutputSize(
  sourceWidth: number,
  sourceHeight: number,
  ratio: number | null,
  settings: PhotoCropSettings,
): { width: number; height: number } {
  const { rect } = cropForRatio(sourceWidth, sourceHeight, ratio, settings);
  return {
    width: Math.max(1, Math.round(rect.sw)),
    height: Math.max(1, Math.round(rect.sh)),
  };
}

export function drawImageCrop(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  ratio: number | null,
  settings: PhotoCropSettings,
  canvasWidth: number,
): void {
  const { rect, ratio: effective } = cropForRatio(
    sourceWidth,
    sourceHeight,
    ratio,
    settings,
  );
  const outputHeight = Math.max(1, Math.round(canvasWidth / effective));

  canvas.width = Math.max(1, Math.round(canvasWidth));
  canvas.height = outputHeight;

  const context = canvas.getContext("2d");
  if (!context) throw new AppError("UTI-016");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    source,
    rect.sx,
    rect.sy,
    rect.sw,
    rect.sh,
    0,
    0,
    canvas.width,
    canvas.height,
  );
}

export async function cropImageFile(
  file: File,
  options: {
    ratio: number | null;
    zoom: number;
    offsetX: number;
    offsetY: number;
    format: OutputFormat;
    quality: number;
    signal?: AbortSignal;
  },
  onProgress: ProgressFn,
): Promise<ResizedImage> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(options.signal);
    onProgress({ value: 30, label: tPick("Membaca gambar...", "Reading image...") });

    const { rect } = cropForRatio(
      decoded.width,
      decoded.height,
      options.ratio,
      options,
    );
    const targetWidth = Math.max(1, Math.round(rect.sw));
    const targetHeight = Math.max(1, Math.round(rect.sh));

    const mime = resolveMimeType(options.format, file.type);
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const context = canvas.getContext("2d");
    if (!context) throw new AppError("UTI-016");

    if (mime === "image/jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      decoded.source,
      rect.sx,
      rect.sy,
      rect.sw,
      rect.sh,
      0,
      0,
      targetWidth,
      targetHeight,
    );

    onProgress({ value: 70, label: tPick("Menyimpan gambar...", "Saving image...") });
    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/png" ? undefined : Math.min(0.95, Math.max(0.3, options.quality)),
    );
    canvas.width = 1;
    canvas.height = 1;
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      mime,
      extension: extensionForMime(mime),
      width: targetWidth,
      height: targetHeight,
    };
  } catch (error) {
    if (options.signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}
