import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage } from "./decode";
import {
  canvasToBlob,
  extensionForMime,
  resolveMimeType,
  type OutputFormat,
} from "./encode";
import {
  clamp,
  createCanvas,
  creativeFontString,
  ensureCreativeFonts,
  rgba,
  type CreativeFontId,
} from "./creative";

export type WatermarkMode = "text" | "logo";

export type WatermarkPositionId =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"
  | "custom";

export const WATERMARK_POSITIONS: {
  id: WatermarkPositionId;
  label: string;
  labelEn: string;
}[] = [
  { id: "top-left", label: "Kiri atas", labelEn: "Top left" },
  { id: "top-center", label: "Atas tengah", labelEn: "Top center" },
  { id: "top-right", label: "Kanan atas", labelEn: "Top right" },
  { id: "middle-left", label: "Kiri tengah", labelEn: "Middle left" },
  { id: "center", label: "Tengah", labelEn: "Center" },
  { id: "middle-right", label: "Kanan tengah", labelEn: "Middle right" },
  { id: "bottom-left", label: "Kiri bawah", labelEn: "Bottom left" },
  { id: "bottom-center", label: "Bawah tengah", labelEn: "Bottom center" },
  { id: "bottom-right", label: "Kanan bawah", labelEn: "Bottom right" },
  { id: "custom", label: "Kustom", labelEn: "Custom" },
];

export type WatermarkFormat = OutputFormat;

export type WatermarkSettings = {
  mode: WatermarkMode;
  text: string;
  font: CreativeFontId;
  bold: boolean;
  italic: boolean;
  fontSize: number;
  color: string;
  opacity: number;
  rotation: number;
  stroke: boolean;
  strokeWidth: number;
  strokeColor: string;
  shadow: boolean;
  logoScale: number;
  positionId: WatermarkPositionId;
  customX: number;
  customY: number;
  margin: number;
  tile: boolean;
  tileGap: number;
  format: WatermarkFormat;
  quality: number;
};

export type WatermarkLogo = {
  image: CanvasImageSource;
  width: number;
  height: number;
};

export type PreparedWatermarkLogo = {
  logo: WatermarkLogo;
  close: () => void;
};

export async function prepareWatermarkLogo(
  file: File,
): Promise<PreparedWatermarkLogo> {
  const decoded = await decodeImage(file);
  return {
    logo: {
      image: decoded.source,
      width: decoded.width,
      height: decoded.height,
    },
    close: decoded.close,
  };
}

type Stamp = {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
};

function createTextStamp(
  settings: WatermarkSettings,
  u: number,
): Stamp | null {
  const text = settings.text.replace(/\r\n?/g, "\n");
  if (!text.trim()) return null;

  const fontPx = Math.max(4, clamp(settings.fontSize, 12, 240) * u);
  const font = creativeFontString(
    settings.font,
    fontPx,
    settings.bold ? 700 : 400,
    settings.italic,
  );
  const strokeW = settings.stroke ? clamp(settings.strokeWidth, 0.5, 10) * u : 0;
  const shadowBlur = settings.shadow ? 8 * u : 0;
  const shadowOffset = settings.shadow ? 3 * u : 0;

  const measure = createCanvas(8, 8);
  measure.ctx.font = font;
  const metrics = measure.ctx.measureText(text);
  const textW = Math.max(1, metrics.width);
  const ascent = Math.max(metrics.actualBoundingBoxAscent, fontPx * 0.72);
  const descent = Math.max(metrics.actualBoundingBoxDescent, fontPx * 0.22);

  const padding = Math.ceil(
    fontPx * 0.2 + strokeW * 1.6 + shadowBlur * 1.6 + Math.abs(shadowOffset) + 3,
  );
  const width = Math.ceil(textW + padding * 2);
  const height = Math.ceil(ascent + descent + padding * 2);
  const { canvas, ctx } = createCanvas(width, height);
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";

  const baselineY = padding + ascent;
  if (settings.shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowOffset;
    ctx.shadowOffsetX = shadowOffset * 0.35;
  }
  if (strokeW > 0) {
    ctx.lineWidth = strokeW;
    ctx.strokeStyle = settings.strokeColor;
    ctx.strokeText(text, padding, baselineY);
  }
  ctx.fillStyle = settings.color;
  ctx.fillText(text, padding, baselineY);
  return { canvas, width, height };
}

// The logo stamp depends on the canvas size, which is known only inside draw.
function buildLogoStamp(
  logo: WatermarkLogo,
  settings: WatermarkSettings,
  canvasWidth: number,
  canvasHeight: number,
  u: number,
): Stamp | null {
  if (logo.width <= 0 || logo.height <= 0) return null;
  const shorter = Math.min(canvasWidth, canvasHeight);
  const logoW = Math.max(1, (clamp(settings.logoScale, 5, 80) / 100) * shorter);
  const logoH = Math.max(1, logoW * (logo.height / logo.width));
  const pad = settings.shadow ? Math.ceil(8 * u) : 0;
  const { canvas, ctx } = createCanvas(
    Math.ceil(logoW + pad * 2),
    Math.ceil(logoH + pad * 2),
  );
  if (settings.shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 9 * u;
    ctx.shadowOffsetY = 3 * u;
    ctx.shadowOffsetX = 1 * u;
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(logo.image, pad, pad, logoW, logoH);
  return { canvas, width: canvas.width, height: canvas.height };
}

function paintStamp(
  ctx: CanvasRenderingContext2D,
  stamp: Stamp,
  settings: WatermarkSettings,
  width: number,
  height: number,
  u: number,
): void {
  const rotation = (clamp(settings.rotation, -180, 180) * Math.PI) / 180;
  const opacity = clamp(settings.opacity, 0, 100) / 100;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const sw = stamp.width;
  const sh = stamp.height;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (settings.tile) {
    const gap = clamp(settings.tileGap, 0, 240) * u;
    const spacingX = Math.max(4 * u, sw + gap);
    const spacingY = Math.max(4 * u, sh + gap);
    const cols = Math.max(1, Math.ceil(width / spacingX) + 1);
    const rows = Math.max(1, Math.ceil(height / spacingY) + 1);
    const startX = (width - (cols - 1) * spacingX) / 2;
    const startY = (height - (rows - 1) * spacingY) / 2;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const cx = startX + col * spacingX;
        const cy = startY + row * spacingY;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        ctx.globalAlpha = opacity;
        ctx.drawImage(stamp.canvas, -sw / 2, -sh / 2);
        ctx.restore();
      }
    }
    ctx.restore();
    return;
  }

  const halfW = (Math.abs(sw * cos) + Math.abs(sh * sin)) / 2;
  const halfH = (Math.abs(sw * sin) + Math.abs(sh * cos)) / 2;
  const marginPx = (clamp(settings.margin, 0, 30) / 100) * Math.min(width, height);

  let cx = width / 2;
  let cy = height / 2;

  if (settings.positionId === "custom") {
    cx = (clamp(settings.customX, 0, 100) / 100) * width;
    cy = (clamp(settings.customY, 0, 100) / 100) * height;
  } else if (settings.positionId !== "center") {
    const [vertical, horizontal] = settings.positionId.split("-");
    if (horizontal === "left") cx = marginPx + halfW;
    else if (horizontal === "right") cx = width - marginPx - halfW;
    if (vertical === "top") cy = marginPx + halfH;
    else if (vertical === "bottom") cy = height - marginPx - halfH;
  } else {
    cx = width / 2;
    cy = height / 2;
  }

  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha = opacity;
  ctx.drawImage(stamp.canvas, -sw / 2, -sh / 2);
  ctx.restore();
}

export function drawWatermarkCanvas(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    height: number;
    image: CanvasImageSource;
    logo?: WatermarkLogo | null;
    settings: WatermarkSettings;
  },
): void {
  const { width, height, image, logo, settings } = options;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  ctx.restore();

  const u = Math.min(width, height) / 1000;
  const stamp =
    settings.mode === "logo"
      ? logo
        ? buildLogoStamp(logo, settings, width, height, u)
        : null
      : createTextStamp(settings, u);
  if (!stamp) return;
  paintStamp(ctx, stamp, settings, width, height, u);
}

export type WatermarkRenderResult = {
  blob: Blob;
  width: number;
  height: number;
  extension: "jpg" | "png" | "webp";
  mime: string;
};

export async function renderWatermarkFile(
  file: File,
  logo: WatermarkLogo | null,
  settings: WatermarkSettings,
  signal: AbortSignal | undefined,
  onProgress?: ProgressFn,
): Promise<WatermarkRenderResult> {
  if (settings.mode === "text" && !settings.text.trim()) {
    throw new AppError(
      "UTI-002",
      tPick(
        "Isi teks watermark terlebih dahulu.",
        "Enter watermark text first.",
      ),
    );
  }
  if (settings.mode === "logo" && !logo) {
    throw new AppError(
      "UTI-002",
      tPick("Pilih logo watermark.", "Select a watermark logo."),
    );
  }

  let decoded: Awaited<ReturnType<typeof decodeImage>> | null = null;
  let canvas: HTMLCanvasElement | null = null;
  try {
    ensureNotAborted(signal);
    onProgress?.({ value: 8, label: "Menyiapkan font..." });
    await ensureCreativeFonts();
    ensureNotAborted(signal);
    onProgress?.({ value: 15, label: "Membaca gambar..." });
    decoded = await decodeImage(file);
    ensureNotAborted(signal);

    const mime = resolveMimeType(settings.format, file.type);
    const { canvas: created, ctx } = createCanvas(decoded.width, decoded.height);
    canvas = created;
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    onProgress?.({ value: 55, label: "Menempelkan watermark..." });
    drawWatermarkCanvas(ctx, {
      width: canvas.width,
      height: canvas.height,
      image: decoded.source,
      logo,
      settings,
    });
    ensureNotAborted(signal);

    onProgress?.({ value: 85, label: "Menyimpan gambar..." });
    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/png" ? undefined : clamp(settings.quality, 0.3, 0.95),
    );
    onProgress?.({ value: 100, label: "Selesai" });
    return {
      blob,
      width: canvas.width,
      height: canvas.height,
      extension: extensionForMime(mime),
      mime,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    if (error instanceof AppError) throw error;
    throw mapError(error);
  } finally {
    decoded?.close();
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}

export function watermarkColor(hex: string, alpha: number): string {
  return rgba(hex, alpha);
}
