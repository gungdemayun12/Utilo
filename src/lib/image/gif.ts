import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import {
  abortedError,
  ensureNotAborted,
  type ProgressFn,
} from "../types";
import { clamp, createCanvas, drawImageFitted } from "./creative";
import { decodeImage } from "./decode";

export type GifFit = "contain" | "cover";
export type GifSizeId =
  | "original"
  | "480"
  | "640"
  | "800"
  | "1080"
  | "custom";
export type GifLoopId = "forever" | "once" | "2x" | "3x" | "5x";
export type GifColorCount = 64 | 128 | 256;

export const GIF_SIZE_PRESETS = [
  { id: "original", label: "Asli (maks 1600)", labelEn: "Original (max 1600)" },
  { id: "480", label: "480 × 480", labelEn: "480 × 480" },
  { id: "640", label: "640 × 640", labelEn: "640 × 640" },
  { id: "800", label: "800 × 800", labelEn: "800 × 800" },
  { id: "1080", label: "1080 × 1080", labelEn: "1080 × 1080" },
  { id: "custom", label: "Kustom", labelEn: "Custom" },
] as const;

export const GIF_LOOPS: {
  id: GifLoopId;
  label: string;
  labelEn: string;
  repeat: number;
}[] = [
  { id: "forever", label: "Terus berulang", labelEn: "Loop forever", repeat: 0 },
  { id: "once", label: "Sekali putar", labelEn: "Play once", repeat: -1 },
  { id: "2x", label: "2 kali", labelEn: "2 times", repeat: 1 },
  { id: "3x", label: "3 kali", labelEn: "3 times", repeat: 2 },
  { id: "5x", label: "5 kali", labelEn: "5 times", repeat: 4 },
];

export const GIF_COLOR_OPTIONS: GifColorCount[] = [64, 128, 256];

export const GIF_MIN_SIDE = 32;
export const GIF_MAX_SIDE = 1600;
export const GIF_MAX_FRAMES = 50;
export const GIF_MIN_DELAY = 20;
export const GIF_MAX_DELAY = 10_000;

export type GifSettings = {
  sizeId: GifSizeId;
  customWidth: number;
  customHeight: number;
  fit: GifFit;
  bgColor: string;
  colors: GifColorCount;
  loop: GifLoopId;
};

export function gifLoopRepeat(loop: GifLoopId): number {
  return GIF_LOOPS.find((item) => item.id === loop)?.repeat ?? 0;
}

export function resolveGifDimensions(
  settings: Pick<GifSettings, "sizeId" | "customWidth" | "customHeight">,
  firstWidth?: number,
  firstHeight?: number,
): { width: number; height: number } {
  if (settings.sizeId === "original") {
    if (
      firstWidth &&
      firstHeight &&
      firstWidth > 0 &&
      firstHeight > 0
    ) {
      const scale = Math.min(
        1,
        GIF_MAX_SIDE / Math.max(firstWidth, firstHeight),
      );
      return {
        width: Math.max(1, Math.round(firstWidth * scale)),
        height: Math.max(1, Math.round(firstHeight * scale)),
      };
    }
    return { width: 640, height: 640 };
  }

  if (settings.sizeId === "custom") {
    return {
      width: Math.round(
        clamp(settings.customWidth, GIF_MIN_SIDE, GIF_MAX_SIDE),
      ),
      height: Math.round(
        clamp(settings.customHeight, GIF_MIN_SIDE, GIF_MAX_SIDE),
      ),
    };
  }

  const preset = Number(settings.sizeId);
  const size = Number.isFinite(preset)
    ? Math.round(clamp(preset, GIF_MIN_SIDE, GIF_MAX_SIDE))
    : 640;
  return { width: size, height: size };
}

export function drawGifFrame(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  imageWidth: number,
  imageHeight: number,
  width: number,
  height: number,
  settings: Pick<GifSettings, "fit" | "bgColor">,
): void {
  ctx.save();
  ctx.fillStyle = settings.bgColor;
  ctx.fillRect(0, 0, width, height);
  drawImageFitted(ctx, image, imageWidth, imageHeight, 0, 0, width, height, {
    fit: settings.fit,
    zoom: 1,
    offsetX: 50,
    offsetY: 50,
  });
  ctx.restore();
}

export type GifFrameSource = {
  file: File;
  delay: number;
};

export type GifRenderResult = {
  blob: Blob;
  width: number;
  height: number;
  frameCount: number;
};

export async function createAnimatedGif(
  frames: GifFrameSource[],
  settings: GifSettings,
  signal: AbortSignal | undefined,
  onProgress: ProgressFn,
): Promise<GifRenderResult> {
  if (frames.length === 0) {
    throw new AppError(
      "UTI-002",
      tPick("Pilih minimal satu gambar.", "Select at least one image."),
    );
  }
  if (frames.length > GIF_MAX_FRAMES) {
    throw new AppError(
      "UTI-006",
      tPick(
        `Maksimal ${GIF_MAX_FRAMES} gambar per GIF.`,
        `Maximum ${GIF_MAX_FRAMES} images per GIF.`,
      ),
    );
  }

  let canvas: HTMLCanvasElement | null = null;
  try {
    ensureNotAborted(signal);
    const gif = GIFEncoder();
    const repeat = gifLoopRepeat(settings.loop);
    const total = frames.length;
    let width = 0;
    let height = 0;

    for (let index = 0; index < total; index += 1) {
      ensureNotAborted(signal);
      onProgress({
        value: (index / total) * 92,
        label: `Memproses frame ${index + 1} dari ${total}...`,
      });

      const decoded = await decodeImage(frames[index].file);
      try {
        ensureNotAborted(signal);
        if (index === 0) {
          const dims = resolveGifDimensions(
            settings,
            decoded.width,
            decoded.height,
          );
          width = dims.width;
          height = dims.height;
          const created = createCanvas(width, height);
          canvas = created.canvas;
        }
        if (!canvas) throw new AppError("UTI-016");
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new AppError("UTI-016");
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, width, height);
        drawGifFrame(
          ctx,
          decoded.source,
          decoded.width,
          decoded.height,
          width,
          height,
          settings,
        );

        const rgba = ctx.getImageData(0, 0, width, height).data;
        const palette = quantize(rgba, settings.colors, {
          format: "rgb565",
        });
        const indexed = applyPalette(rgba, palette, "rgb565");
        const delay = Math.round(
          clamp(frames[index].delay, GIF_MIN_DELAY, GIF_MAX_DELAY),
        );
        gif.writeFrame(indexed, width, height, {
          palette,
          delay,
          repeat,
        });
      } finally {
        decoded.close();
      }
    }

    ensureNotAborted(signal);
    onProgress({ value: 96, label: "Menulis file GIF..." });
    gif.finish();
    const raw = gif.bytes();
    const copy = new Uint8Array(raw.byteLength);
    copy.set(raw);
    const blob = new Blob([copy.buffer], { type: "image/gif" });
    onProgress({ value: 100, label: "Selesai" });
    return { blob, width, height, frameCount: total };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}
