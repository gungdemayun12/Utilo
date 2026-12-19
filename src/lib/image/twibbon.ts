import { mapError, AppError } from "../errors/AppError";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage } from "./decode";
import { canvasToBlob } from "./encode";
import {
  clamp,
  createCanvas,
  drawImageFitted,
  rgba,
  roundRectPath,
  type ImageFitMode,
} from "./creative";

export type TwibbonFrameId =
  | "none"
  | "classic"
  | "floral"
  | "polaroid"
  | "geometric"
  | "ribbon"
  | "gold"
  | "minimal"
  | "retro"
  | "campus";

export type TwibbonFrameFit = "contain" | "cover" | "stretch";
export type TwibbonImageFormat = "png" | "jpeg";

export const TWIBBON_FRAMES: {
  id: TwibbonFrameId;
  label: string;
  labelEn: string;
}[] = [
  { id: "none", label: "Tanpa bingkai", labelEn: "No frame" },
  { id: "classic", label: "Klasik", labelEn: "Classic" },
  { id: "floral", label: "Floral", labelEn: "Floral" },
  { id: "polaroid", label: "Polaroid", labelEn: "Polaroid" },
  { id: "geometric", label: "Geometris", labelEn: "Geometric" },
  { id: "ribbon", label: "Pita", labelEn: "Ribbon" },
  { id: "gold", label: "Emas", labelEn: "Gold" },
  { id: "minimal", label: "Minimal", labelEn: "Minimal" },
  { id: "retro", label: "Retro", labelEn: "Retro" },
  { id: "campus", label: "Kampus", labelEn: "Campus" },
];

export const TWIBBON_SIZE_PRESETS = [
  { id: "square", label: "1:1 · 1080 × 1080", width: 1080, height: 1080 },
  { id: "portrait", label: "4:5 · 1080 × 1350", width: 1080, height: 1350 },
  { id: "story", label: "9:16 · 1080 × 1920", width: 1080, height: 1920 },
  { id: "wide", label: "16:9 · 1920 × 1080", width: 1920, height: 1080 },
  { id: "custom", label: "Kustom", width: 0, height: 0 },
] as const;

export const TWIBBON_MIN_SIZE = 256;
export const TWIBBON_MAX_SIZE = 4096;

export type TwibbonSizeId =
  | "square"
  | "portrait"
  | "story"
  | "wide"
  | "custom";

export type TwibbonFrameSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TwibbonSettings = {
  sizeId: TwibbonSizeId;
  customWidth: number;
  customHeight: number;
  frameId: TwibbonFrameId;
  frameColor: string;
  frameOpacity: number;
  frameFit: TwibbonFrameFit;
  frameScale: number;
  autoSlot: boolean;
  photoFit: ImageFitMode;
  zoom: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  background: string;
  transparentBg: boolean;
  format: TwibbonImageFormat;
  quality: number;
};

const SLOT_ALPHA_THRESHOLD = 40;
const SLOT_MAX_ANALYSIS_SIDE = 420;

export function detectFrameSlot(
  source: CanvasImageSource,
  width: number,
  height: number,
): TwibbonFrameSlot | null {
  if (
    typeof document === "undefined" ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 2 ||
    height < 2
  ) {
    return null;
  }

  const scale = Math.min(1, SLOT_MAX_ANALYSIS_SIDE / Math.max(width, height));
  const w = Math.max(2, Math.round(width * scale));
  const h = Math.max(2, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  let data: Uint8ClampedArray;
  try {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    return null;
  }

  const total = w * h;
  const visited = new Uint8Array(total);
  const stack: number[] = [];
  let best: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    area: number;
  } | null = null;

  for (let start = 0; start < total; start += 1) {
    if (visited[start]) continue;
    if (data[start * 4 + 3] >= SLOT_ALPHA_THRESHOLD) {
      visited[start] = 1;
      continue;
    }

    let area = 0;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    let touchesBorder = false;
    visited[start] = 1;
    stack.push(start);

    while (stack.length > 0) {
      const index = stack.pop() as number;
      const px = index % w;
      const py = (index - px) / w;
      area += 1;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (px === 0 || py === 0 || px === w - 1 || py === h - 1) {
        touchesBorder = true;
      }
      if (px > 0) {
        const next = index - 1;
        if (!visited[next] && data[next * 4 + 3] < SLOT_ALPHA_THRESHOLD) {
          visited[next] = 1;
          stack.push(next);
        }
      }
      if (px < w - 1) {
        const next = index + 1;
        if (!visited[next] && data[next * 4 + 3] < SLOT_ALPHA_THRESHOLD) {
          visited[next] = 1;
          stack.push(next);
        }
      }
      if (py > 0) {
        const next = index - w;
        if (!visited[next] && data[next * 4 + 3] < SLOT_ALPHA_THRESHOLD) {
          visited[next] = 1;
          stack.push(next);
        }
      }
      if (py < h - 1) {
        const next = index + w;
        if (!visited[next] && data[next * 4 + 3] < SLOT_ALPHA_THRESHOLD) {
          visited[next] = 1;
          stack.push(next);
        }
      }
    }

    if (touchesBorder) continue;
    if (area < total * 0.02) continue;
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    if (bw < w * 0.08 || bh < h * 0.08) continue;
    if (!best || area > best.area) {
      best = { x0: minX, y0: minY, x1: maxX, y1: maxY, area };
    }
  }

  if (!best) return null;

  const padX = Math.max(1.5 / w, 0.012);
  const padY = Math.max(1.5 / h, 0.012);
  const nx0 = Math.max(0, best.x0 / w - padX);
  const ny0 = Math.max(0, best.y0 / h - padY);
  const nx1 = Math.min(1, (best.x1 + 1) / w + padX);
  const ny1 = Math.min(1, (best.y1 + 1) / h + padY);
  return { x: nx0, y: ny0, width: nx1 - nx0, height: ny1 - ny0 };
}

export function twibbonOutputSize(settings: TwibbonSettings): {
  width: number;
  height: number;
} {
  const preset = TWIBBON_SIZE_PRESETS.find((item) => item.id === settings.sizeId);
  if (preset && preset.width > 0) {
    return { width: preset.width, height: preset.height };
  }
  return {
    width: Math.round(
      clamp(settings.customWidth, TWIBBON_MIN_SIZE, TWIBBON_MAX_SIZE),
    ),
    height: Math.round(
      clamp(settings.customHeight, TWIBBON_MIN_SIZE, TWIBBON_MAX_SIZE),
    ),
  };
}

function cornerFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  core: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  for (let i = 0; i < 5; i += 1) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.66, radius * 0.38, radius * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = fill;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

function drawBuiltinFrame(
  ctx: CanvasRenderingContext2D,
  id: Exclude<TwibbonFrameId, "none">,
  w: number,
  h: number,
  color: string,
  opacity: number,
): void {
  const s = Math.min(w, h) / 1080;
  ctx.save();
  ctx.globalAlpha = clamp(opacity, 0, 1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineJoin = "miter";

  const border = (inset: number, width: number, radius = 0) => {
    roundRectPath(ctx, inset, inset, w - inset * 2, h - inset * 2, radius);
    ctx.lineWidth = width;
    ctx.stroke();
  };

  switch (id) {
    case "classic": {
      border(28 * s, 12 * s);
      border(48 * s, 3 * s);
      const corner = 52 * s;
      for (const [cx, cy] of [
        [corner, corner],
        [w - corner, corner],
        [corner, h - corner],
        [w - corner, h - corner],
      ]) {
        drawDiamond(ctx, cx, cy, 15 * s, color);
        drawDiamond(ctx, cx, cy, 7 * s, rgba("#000000", 0.18));
      }
      break;
    }
    case "floral": {
      border(32 * s, 5 * s);
      const corner = 78 * s;
      const spots: [number, number, number][] = [
        [corner, corner, 1],
        [w - corner, corner, -1],
        [corner, h - corner, 1],
        [w - corner, h - corner, -1],
      ];
      for (const [cx, cy, dir] of spots) {
        cornerFlower(ctx, cx, cy, 54 * s, color, rgba("#ffffff", 0.55));
        cornerFlower(ctx, cx + 72 * s * dir, cy + 30 * s, 28 * s, color, rgba("#ffffff", 0.5));
        cornerFlower(ctx, cx + 26 * s, cy + 76 * s, 24 * s, color, rgba("#ffffff", 0.5));
        ctx.strokeStyle = color;
        ctx.lineWidth = 4 * s;
        ctx.beginPath();
        ctx.arc(cx, cy, 96 * s, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case "polaroid": {
      const side = 34 * s;
      const top = 34 * s;
      const bottom = 156 * s;
      ctx.fillRect(0, 0, w, top);
      ctx.fillRect(0, 0, side, h);
      ctx.fillRect(w - side, 0, side, h);
      ctx.fillRect(0, h - bottom, w, bottom);
      ctx.strokeStyle = rgba("#000000", 0.16);
      ctx.lineWidth = 3 * s;
      ctx.strokeRect(side + 2 * s, top + 2 * s, w - side * 2 - 4 * s, h - top - bottom - 4 * s);
      ctx.fillStyle = rgba("#000000", 0.14);
      ctx.fillRect(side, top, w - side * 2, 3 * s);
      break;
    }
    case "geometric": {
      border(30 * s, 10 * s);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(150 * s, 0);
      ctx.lineTo(0, 150 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w - 150 * s, 0);
      ctx.lineTo(w, 150 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(150 * s, h);
      ctx.lineTo(0, h - 150 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(w - 150 * s, h);
      ctx.lineTo(w, h - 150 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba("#ffffff", 0.35);
      ctx.lineWidth = 3 * s;
      for (const [x1, y1, x2, y2] of [
        [24 * s, 0, 0, 24 * s],
        [w - 24 * s, 0, w, 24 * s],
        [24 * s, h, 0, h - 24 * s],
        [w - 24 * s, h, w, h - 24 * s],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      break;
    }
    case "ribbon": {
      border(28 * s, 6 * s);
      const bandH = 140 * s;
      const y = h - bandH - 58 * s;
      ctx.beginPath();
      ctx.moveTo(0, y + 16 * s);
      ctx.lineTo(w, y);
      ctx.lineTo(w, y + bandH);
      ctx.lineTo(0, y + bandH + 16 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = rgba("#000000", 0.18);
      ctx.beginPath();
      ctx.moveTo(0, y + bandH + 16 * s);
      ctx.lineTo(64 * s, y + bandH - 12 * s);
      ctx.lineTo(64 * s, y + bandH + 44 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, y + bandH);
      ctx.lineTo(w - 64 * s, y + bandH - 28 * s);
      ctx.lineTo(w - 64 * s, y + bandH + 28 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba("#ffffff", 0.38);
      ctx.lineWidth = 3 * s;
      for (const dy of [28 * s, bandH - 28 * s]) {
        ctx.beginPath();
        ctx.moveTo(64 * s, y + dy + 8 * s);
        ctx.lineTo(w - 64 * s, y + dy - 8 * s);
        ctx.stroke();
      }
      drawDiamond(ctx, 90 * s, 82 * s, 17 * s, color);
      break;
    }
    case "gold": {
      border(26 * s, 3 * s);
      border(44 * s, 9 * s);
      border(62 * s, 2 * s);
      for (const [cx, cy] of [
        [44 * s, 44 * s],
        [w - 44 * s, 44 * s],
        [44 * s, h - 44 * s],
        [w - 44 * s, h - 44 * s],
      ]) {
        drawDiamond(ctx, cx, cy, 20 * s, color);
        drawDiamond(ctx, cx, cy, 9 * s, rgba("#000000", 0.22));
      }
      const midTop = [w / 2, 44 * s] as const;
      drawDiamond(ctx, midTop[0], midTop[1], 16 * s, color);
      drawDiamond(ctx, w / 2, h - 44 * s, 16 * s, color);
      break;
    }
    case "minimal": {
      border(30 * s, 2.5 * s);
      const tick = 78 * s;
      const inset = 30 * s;
      ctx.lineWidth = 10 * s;
      ctx.lineCap = "square";
      for (const [x, y, dx, dy] of [
        [inset, inset, 1, 1],
        [w - inset, inset, -1, 1],
        [inset, h - inset, 1, -1],
        [w - inset, h - inset, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * tick, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * tick);
        ctx.stroke();
      }
      break;
    }
    case "retro": {
      border(28 * s, 12 * s, 58 * s);
      border(50 * s, 3 * s, 40 * s);
      ctx.save();
      roundRectPath(ctx, 28 * s, 28 * s, w - 56 * s, h - 56 * s, 58 * s);
      ctx.clip();
      for (const [cx, cy] of [
        [60 * s, 60 * s],
        [w - 60 * s, 60 * s],
        [60 * s, h - 60 * s],
        [w - 60 * s, h - 60 * s],
      ]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx, cy, 46 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgba("#ffffff", 0.45);
        ctx.beginPath();
        ctx.arc(cx, cy, 22 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "campus": {
      const topH = 112 * s;
      const bottomH = 132 * s;
      ctx.fillRect(0, 0, w, topH);
      ctx.fillRect(0, h - bottomH, w, bottomH);
      ctx.fillStyle = rgba("#ffffff", 0.28);
      ctx.fillRect(0, topH - 16 * s, w, 5 * s);
      ctx.fillRect(0, h - bottomH + 11 * s, w, 5 * s);
      ctx.fillStyle = rgba("#000000", 0.16);
      ctx.fillRect(0, topH, w, 3 * s);
      ctx.fillRect(0, h - bottomH - 3 * s, w, 3 * s);
      drawDiamond(ctx, w / 2, topH / 2, 26 * s, rgba("#ffffff", 0.7));
      drawDiamond(ctx, w / 2, h - bottomH / 2, 30 * s, rgba("#ffffff", 0.7));
      for (const x of [64 * s, w - 64 * s]) {
        ctx.strokeStyle = rgba("#ffffff", 0.45);
        ctx.lineWidth = 4 * s;
        for (let i = 0; i < 3; i += 1) {
          ctx.beginPath();
          ctx.moveTo(x - 34 * s, topH / 2 + (i - 1) * 22 * s);
          ctx.lineTo(x + 34 * s, topH / 2 + (i - 1) * 22 * s - 10 * s);
          ctx.stroke();
        }
      }
      break;
    }
  }
  ctx.restore();
}

export type TwibbonDrawOptions = {
  width: number;
  height: number;
  photo: CanvasImageSource;
  photoWidth: number;
  photoHeight: number;
  frame?: CanvasImageSource | null;
  frameWidth?: number;
  frameHeight?: number;
  frameSlot?: TwibbonFrameSlot | null;
  settings: TwibbonSettings;
};

export function drawTwibbonCanvas(
  ctx: CanvasRenderingContext2D,
  options: TwibbonDrawOptions,
): void {
  const { width, height, settings } = options;
  ctx.save();
  ctx.clearRect(0, 0, width, height);

  const needsSolidBackground =
    !settings.transparentBg || settings.format === "jpeg";
  if (needsSolidBackground) {
    ctx.fillStyle = settings.background;
    ctx.fillRect(0, 0, width, height);
  }

  const frame =
    options.frame && options.frameWidth && options.frameHeight
      ? options.frame
      : null;
  let frameRect: { dx: number; dy: number; drawW: number; drawH: number } | null =
    null;
  if (frame && options.frameWidth && options.frameHeight) {
    const scale = clamp(settings.frameScale, 0.5, 1.2);
    let drawW: number;
    let drawH: number;
    if (settings.frameFit === "stretch") {
      drawW = width * scale;
      drawH = height * scale;
    } else {
      const base =
        settings.frameFit === "cover"
          ? Math.max(width / options.frameWidth, height / options.frameHeight)
          : Math.min(width / options.frameWidth, height / options.frameHeight);
      drawW = options.frameWidth * base * scale;
      drawH = options.frameHeight * base * scale;
    }
    frameRect = {
      dx: (width - drawW) / 2,
      dy: (height - drawH) / 2,
      drawW,
      drawH,
    };
  }

  const slot =
    frameRect && options.frameSlot && settings.autoSlot
      ? options.frameSlot
      : null;

  if (slot && frameRect) {
    const sx = frameRect.dx + clamp(slot.x, 0, 1) * frameRect.drawW;
    const sy = frameRect.dy + clamp(slot.y, 0, 1) * frameRect.drawH;
    const sw = Math.max(1, clamp(slot.width, 0, 1) * frameRect.drawW);
    const sh = Math.max(1, clamp(slot.height, 0, 1) * frameRect.drawH);
    drawImageFitted(
      ctx,
      options.photo,
      options.photoWidth,
      options.photoHeight,
      sx,
      sy,
      sw,
      sh,
      {
        fit: "cover",
        zoom: Math.max(1, settings.zoom),
        offsetX: settings.offsetX,
        offsetY: settings.offsetY,
        rotation: settings.rotation,
      },
    );
  } else {
    drawImageFitted(
      ctx,
      options.photo,
      options.photoWidth,
      options.photoHeight,
      0,
      0,
      width,
      height,
      {
        fit: settings.photoFit,
        zoom: settings.zoom,
        offsetX: settings.offsetX,
        offsetY: settings.offsetY,
        rotation: settings.rotation,
      },
    );
  }

  if (frame && frameRect) {
    ctx.save();
    ctx.globalAlpha = clamp(settings.frameOpacity, 0, 1);
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      frame,
      frameRect.dx,
      frameRect.dy,
      frameRect.drawW,
      frameRect.drawH,
    );
    ctx.restore();
  } else if (settings.frameId !== "none") {
    drawBuiltinFrame(
      ctx,
      settings.frameId,
      width,
      height,
      settings.frameColor,
      settings.frameOpacity,
    );
  }

  ctx.restore();
}

export type TwibbonRenderResult = {
  blob: Blob;
  width: number;
  height: number;
  extension: "png" | "jpg";
};

export async function renderTwibbon(
  photoFile: File,
  frameFile: File | null,
  settings: TwibbonSettings,
  signal: AbortSignal | undefined,
  onProgress: ProgressFn,
): Promise<TwibbonRenderResult> {
  let photo: Awaited<ReturnType<typeof decodeImage>> | null = null;
  let frame: Awaited<ReturnType<typeof decodeImage>> | null = null;

  try {
    ensureNotAborted(signal);
    onProgress({ value: 12, label: "Membaca foto..." });
    photo = await decodeImage(photoFile);
    ensureNotAborted(signal);
    if (frameFile) {
      onProgress({ value: 28, label: "Membaca bingkai..." });
      frame = await decodeImage(frameFile);
    }
    ensureNotAborted(signal);

    const { width, height } = twibbonOutputSize(settings);
    const { canvas, ctx } = createCanvas(width, height);
    if (!ctx) throw new AppError("UTI-016");

    onProgress({ value: 45, label: "Menyusun twibbon..." });
    const frameSlot = frame
      ? detectFrameSlot(frame.source, frame.width, frame.height)
      : null;
    drawTwibbonCanvas(ctx, {
      width,
      height,
      photo: photo.source,
      photoWidth: photo.width,
      photoHeight: photo.height,
      frame: frame?.source ?? null,
      frameWidth: frame?.width ?? 0,
      frameHeight: frame?.height ?? 0,
      frameSlot,
      settings,
    });
    ensureNotAborted(signal);

    onProgress({ value: 78, label: "Menyimpan gambar..." });
    const mime =
      settings.transparentBg || settings.format === "png"
        ? "image/png"
        : "image/jpeg";
    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/jpeg" ? clamp(settings.quality, 0.3, 0.95) : undefined,
    );
    canvas.width = 1;
    canvas.height = 1;
    onProgress({ value: 100, label: "Selesai" });
    return {
      blob,
      width,
      height,
      extension: mime === "image/png" ? "png" : "jpg",
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    photo?.close();
    frame?.close();
  }
}
