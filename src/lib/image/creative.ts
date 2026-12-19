export type CreativeFontId =
  | "sans"
  | "serif"
  | "mono"
  | "script"
  | "vibes"
  | "pacifico"
  | "sacramento"
  | "satisfy";

export type CreativePatternId =
  | "solid"
  | "dots"
  | "stripes"
  | "checks"
  | "floral"
  | "leaves"
  | "confetti"
  | "stars"
  | "grid"
  | "waves"
  | "paper"
  | "radial";

export const CREATIVE_PATTERNS: { id: CreativePatternId; label: string }[] = [
  { id: "solid", label: "Polos" },
  { id: "dots", label: "Titik" },
  { id: "stripes", label: "Garis miring" },
  { id: "checks", label: "Gingham" },
  { id: "floral", label: "Bunga" },
  { id: "leaves", label: "Dedaunan" },
  { id: "confetti", label: "Konfeti" },
  { id: "stars", label: "Bintang" },
  { id: "grid", label: "Kisi" },
  { id: "waves", label: "Gelombang" },
  { id: "paper", label: "Kertas" },
  { id: "radial", label: "Cahaya" },
];

type FontDef = {
  id: CreativeFontId;
  label: string;
  family: string;
  css: string;
  weights: number[];
};

export const CREATIVE_FONTS: FontDef[] = [
  {
    id: "sans",
    label: "Instrument Sans",
    family: "Instrument Sans",
    css: '"Instrument Sans", system-ui, sans-serif',
    weights: [400, 500],
  },
  {
    id: "serif",
    label: "Instrument Serif",
    family: "Instrument Serif",
    css: '"Instrument Serif", Georgia, serif',
    weights: [400],
  },
  {
    id: "mono",
    label: "IBM Plex Mono",
    family: "IBM Plex Mono",
    css: '"IBM Plex Mono", ui-monospace, monospace',
    weights: [400],
  },
  {
    id: "script",
    label: "Dancing Script",
    family: "Dancing Script",
    css: '"Dancing Script", cursive',
    weights: [400, 700],
  },
  {
    id: "vibes",
    label: "Great Vibes",
    family: "Great Vibes",
    css: '"Great Vibes", cursive',
    weights: [400],
  },
  {
    id: "pacifico",
    label: "Pacifico",
    family: "Pacifico",
    css: '"Pacifico", cursive',
    weights: [400],
  },
  {
    id: "sacramento",
    label: "Sacramento",
    family: "Sacramento",
    css: '"Sacramento", cursive',
    weights: [400],
  },
  {
    id: "satisfy",
    label: "Satisfy",
    family: "Satisfy",
    css: '"Satisfy", cursive',
    weights: [400],
  },
];

const FONT_BY_ID = new Map(CREATIVE_FONTS.map((font) => [font.id, font]));
const loadedFonts = new Set<string>();
let fontsPromise: Promise<void> | null = null;

export function getCreativeFont(id: string): FontDef {
  return FONT_BY_ID.get(id as CreativeFontId) ?? CREATIVE_FONTS[0];
}

export function resolveFontWeight(
  id: CreativeFontId,
  requested: number,
): number {
  const font = getCreativeFont(id);
  if (font.weights.includes(requested)) return requested;
  let best = font.weights[0];
  for (const weight of font.weights) {
    if (Math.abs(weight - requested) < Math.abs(best - requested)) best = weight;
  }
  return best;
}

export function creativeFontString(
  id: CreativeFontId,
  sizePx: number,
  weight = 400,
  italic = false,
): string {
  const font = getCreativeFont(id);
  const resolved = resolveFontWeight(id, weight);
  return `${italic ? "italic " : ""}${resolved} ${sizePx}px ${font.css}`;
}

export function applyCreativeFont(
  ctx: CanvasRenderingContext2D,
  id: CreativeFontId,
  sizePx: number,
  weight = 400,
  italic = false,
): void {
  ctx.font = creativeFontString(id, sizePx, weight, italic);
}

export async function ensureCreativeFonts(
  ids: CreativeFontId[] = CREATIVE_FONTS.map((font) => font.id),
): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) return;

  const tasks: Promise<unknown>[] = [];
  for (const id of ids) {
    const font = getCreativeFont(id);
    for (const weight of font.weights) {
      const key = `${id}-${weight}`;
      if (loadedFonts.has(key)) continue;
      loadedFonts.add(key);
      tasks.push(
        document.fonts
          .load(`${weight} 32px "${font.family}"`)
          .catch(() => undefined),
      );
    }
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
  try {
    await document.fonts.ready;
  } catch {
    // Font loading failures fall back to the CSS font stack.
  }
}

export function ensureAllCreativeFonts(): Promise<void> {
  if (!fontsPromise) {
    fontsPromise = ensureCreativeFonts().catch(() => undefined);
  }
  return fontsPromise;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function isValidHexColor(value: string): boolean {
  return /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim());
}

export function normalizeHex(value: string, fallback = "#000000"): string {
  const trimmed = value.trim();
  if (!isValidHexColor(trimmed)) return fallback;
  if (trimmed.length === 4) {
    return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const safe = normalizeHex(hex, "#000000");
  return {
    r: parseInt(safe.slice(1, 3), 16),
    g: parseInt(safe.slice(3, 5), 16),
    b: parseInt(safe.slice(5, 7), 16),
  };
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

export function mixHex(a: string, b: string, amount: number): string {
  const t = clamp(amount, 0, 1);
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const toHex = (value: number) =>
    Math.round(value).toString(16).padStart(2, "0");
  return `#${toHex(ca.r + (cb.r - ca.r) * t)}${toHex(ca.g + (cb.g - ca.g) * t)}${toHex(
    ca.b + (cb.b - ca.b) * t,
  )}`.toUpperCase();
}

export function createCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is unavailable");
  return { canvas, ctx };
}

export function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image could not be loaded"));
    };
    image.src = url;
  });
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = clamp(radius, 0, Math.min(width, height) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

export type ImageFitMode = "cover" | "contain";

export type FitOptions = {
  fit?: ImageFitMode;
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  rotation?: number;
};

export type ClipBox = {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
};

export function drawImageFitted(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  x: number,
  y: number,
  width: number,
  height: number,
  options: FitOptions = {},
  clip?: ClipBox,
): void {
  if (srcWidth <= 0 || srcHeight <= 0 || width <= 0 || height <= 0) return;

  const fit = options.fit ?? "cover";
  const zoom = clamp(options.zoom ?? 1, 0.1, 8);
  const offsetX = clamp(options.offsetX ?? 50, 0, 100);
  const offsetY = clamp(options.offsetY ?? 50, 0, 100);
  const rotation = clamp(options.rotation ?? 0, -360, 360);

  const baseScale =
    fit === "cover"
      ? Math.max(width / srcWidth, height / srcHeight)
      : Math.min(width / srcWidth, height / srcHeight);
  const scale = baseScale * zoom;
  const drawW = srcWidth * scale;
  const drawH = srcHeight * scale;
  const drawX = x + (width - drawW) * (offsetX / 100);
  const drawY = y + (height - drawH) * (offsetY / 100);

  ctx.save();
  if (clip) {
    roundRectPath(ctx, clip.x, clip.y, clip.w, clip.h, clip.r ?? 0);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (rotation !== 0) {
    ctx.translate(drawX + drawW / 2, drawY + drawH / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
  } else {
    ctx.drawImage(image, drawX, drawY, drawW, drawH);
  }
  ctx.restore();
}

export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = text.replace(/\r\n?/g, "\n").split("\n");
  const safeWidth = Math.max(1, maxWidth);

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }

    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= safeWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        lines.push(line);
        line = "";
      }
      if (ctx.measureText(word).width <= safeWidth) {
        line = word;
        continue;
      }
      let chunk = "";
      for (const char of Array.from(word)) {
        const next = chunk + char;
        if (chunk && ctx.measureText(next).width > safeWidth) {
          lines.push(chunk);
          chunk = char;
        } else {
          chunk = next;
        }
      }
      line = chunk;
    }
    if (line) lines.push(line);
  }

  if (lines.length === 0) lines.push("");
  return lines;
}

export type TextBlockOptions = {
  text: string;
  x: number;
  y: number;
  maxWidth: number;
  fontId: CreativeFontId;
  fontSize: number;
  color: string;
  align?: CanvasTextAlign;
  lineHeight?: number;
  weight?: number;
  italic?: boolean;
  uppercase?: boolean;
  maxLines?: number;
};

export type TextBlockLayout = {
  lines: string[];
  height: number;
  lineHeight: number;
  fontSize: number;
};

export function measureTextBlock(
  ctx: CanvasRenderingContext2D,
  options: TextBlockOptions,
): TextBlockLayout {
  const fontSize = Math.max(1, options.fontSize);
  const lineHeight = fontSize * (options.lineHeight ?? 1.25);
  applyCreativeFont(
    ctx,
    options.fontId,
    fontSize,
    options.weight ?? 400,
    options.italic ?? false,
  );
  const content = options.uppercase ? options.text.toUpperCase() : options.text;
  let lines = wrapTextLines(ctx, content, options.maxWidth);
  if (options.maxLines && lines.length > options.maxLines) {
    lines = lines.slice(0, options.maxLines);
  }
  return { lines, height: lines.length * lineHeight, lineHeight, fontSize };
}

export function drawMeasuredTextBlock(
  ctx: CanvasRenderingContext2D,
  layout: TextBlockLayout,
  options: {
    x: number;
    y: number;
    maxWidth: number;
    align?: CanvasTextAlign;
    color: string;
    opacity?: number;
  },
): void {
  const align = options.align ?? "left";
  const anchorX =
    align === "center"
      ? options.x + options.maxWidth / 2
      : align === "right" || align === "end"
        ? options.x + options.maxWidth
        : options.x;

  ctx.save();
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillStyle = options.color;
  if (options.opacity !== undefined) ctx.globalAlpha = options.opacity;
  layout.lines.forEach((line, index) => {
    if (line) {
      ctx.fillText(line, anchorX, options.y + index * layout.lineHeight);
    }
  });
  ctx.restore();
}

export function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  options: TextBlockOptions,
): TextBlockLayout {
  const layout = measureTextBlock(ctx, options);
  drawMeasuredTextBlock(ctx, layout, {
    x: options.x,
    y: options.y,
    maxWidth: options.maxWidth,
    align: options.align,
    color: options.color,
  });
  return layout;
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type PatternColors = {
  bg: string;
  accent: string;
  ink?: string;
};

function drawFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  petalColor: string,
  centerColor: string,
  petals = 5,
  rotation = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < petals; i += 1) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.62, radius * 0.36, radius * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  length: number,
  width: number,
  rotation: number,
  fill: string,
  vein: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.5, width, 0, 0);
  ctx.fill();
  ctx.strokeStyle = vein;
  ctx.lineWidth = Math.max(1, length * 0.025);
  ctx.beginPath();
  ctx.moveTo(length * 0.08, 0);
  ctx.lineTo(length * 0.86, 0);
  ctx.stroke();
  ctx.restore();
}

function drawBranch(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  angle: number,
  length: number,
  leafLength: number,
  leafWidth: number,
  s: number,
  accent: string,
): void {
  const endX = startX + Math.cos(angle) * length;
  const endY = startY + Math.sin(angle) * length;
  const ctrlX = startX + Math.cos(angle - 0.45) * length * 0.55;
  const ctrlY = startY + Math.sin(angle - 0.45) * length * 0.55;

  ctx.save();
  ctx.strokeStyle = rgba(accent, 0.32);
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
  ctx.stroke();

  for (let i = 1; i <= 6; i += 1) {
    const t = i / 7;
    const inv = 1 - t;
    const px = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const py = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const tangent = Math.atan2(
      2 * inv * (ctrlY - startY) + 2 * t * (endY - ctrlY),
      2 * inv * (ctrlX - startX) + 2 * t * (endX - ctrlX),
    );
    const side = i % 2 === 0 ? 1 : -1;
    const leafRot = tangent + side * 0.95;
    drawLeaf(
      ctx,
      px,
      py,
      leafLength * (1 - t * 0.25),
      leafWidth,
      leafRot,
      rgba(accent, side > 0 ? 0.3 : 0.22),
      rgba(accent, 0.38),
    );
  }
  drawLeaf(ctx, endX, endY, leafLength, leafWidth, angle, rgba(accent, 0.34), rgba(accent, 0.42));
  ctx.restore();
}

export function drawPatternBackground(
  ctx: CanvasRenderingContext2D,
  pattern: CreativePatternId,
  x: number,
  y: number,
  width: number,
  height: number,
  colors: PatternColors,
): void {
  if (width <= 0 || height <= 0) return;
  const s = Math.min(width, height) / 1080;
  const accent = colors.accent;
  const random = seededRandom(
    1000 +
      Array.from(pattern).reduce((sum, char) => sum + char.charCodeAt(0), 0),
  );

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.translate(x, y);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);

  switch (pattern) {
    case "solid": {
      break;
    }
    case "dots": {
      const step = 62 * s;
      const radius = 4.6 * s;
      for (let row = 0, cy = step / 2; cy < height + step; row += 1, cy += step) {
        for (let cx = row % 2 === 0 ? step / 2 : step; cx < width + step; cx += step) {
          ctx.fillStyle = rgba(accent, 0.3);
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case "stripes": {
      const diagonal = Math.hypot(width, height);
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(-Math.PI / 4);
      const step = 64 * s;
      for (let pos = -diagonal; pos < diagonal; pos += step) {
        ctx.fillStyle = rgba(accent, 0.16);
        ctx.fillRect(pos, -diagonal, 20 * s, diagonal * 2);
        ctx.fillStyle = rgba(accent, 0.2);
        ctx.fillRect(pos + 36 * s, -diagonal, 2.5 * s, diagonal * 2);
      }
      ctx.restore();
      break;
    }
    case "checks": {
      const cell = 78 * s;
      for (let i = 0; i * cell < width + cell; i += 1) {
        if (i % 2 === 0) {
          ctx.fillStyle = rgba(accent, 0.14);
          ctx.fillRect(i * cell, 0, cell, height);
        }
      }
      for (let j = 0; j * cell < height + cell; j += 1) {
        if (j % 2 === 0) {
          ctx.fillStyle = rgba(accent, 0.14);
          ctx.fillRect(0, j * cell, width, cell);
        }
      }
      ctx.strokeStyle = rgba(accent, 0.16);
      ctx.lineWidth = 1.5 * s;
      for (let i = 0; i * cell < width + cell; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, height);
        ctx.stroke();
      }
      for (let j = 0; j * cell < height + cell; j += 1) {
        ctx.beginPath();
        ctx.moveTo(0, j * cell);
        ctx.lineTo(width, j * cell);
        ctx.stroke();
      }
      break;
    }
    case "grid": {
      const step = 68 * s;
      let index = 0;
      for (let gx = 0; gx <= width + step; gx += step, index += 1) {
        const major = index % 4 === 0;
        ctx.strokeStyle = rgba(accent, major ? 0.26 : 0.13);
        ctx.lineWidth = (major ? 3 : 1.5) * s;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      index = 0;
      for (let gy = 0; gy <= height + step; gy += step, index += 1) {
        const major = index % 4 === 0;
        ctx.strokeStyle = rgba(accent, major ? 0.26 : 0.13);
        ctx.lineWidth = (major ? 3 : 1.5) * s;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
      break;
    }
    case "paper": {
      for (let i = 0; i < 190; i += 1) {
        const px = random() * width;
        const py = random() * height;
        const len = (16 + random() * 90) * s;
        const angle = random() * Math.PI;
        ctx.strokeStyle = rgba(accent, 0.05 + random() * 0.06);
        ctx.lineWidth = (0.8 + random() * 1.4) * s;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(angle) * len, py + Math.sin(angle) * len);
        ctx.stroke();
      }
      for (let i = 0; i < 380; i += 1) {
        ctx.fillStyle = rgba(accent, 0.05);
        ctx.beginPath();
        ctx.arc(random() * width, random() * height, (0.8 + random() * 1.6) * s, 0, Math.PI * 2);
        ctx.fill();
      }
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.25,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.75,
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0.09)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case "waves": {
      const rows = 9;
      const gap = height / rows;
      for (let row = 0; row <= rows; row += 1) {
        const baseY = row * gap + gap * 0.3;
        const amplitude = (16 + (row % 3) * 7) * s;
        const wavelength = (300 + (row % 2) * 140) * s;
        const phase = row * 0.9;
        ctx.beginPath();
        for (let px = 0; px <= width + 16 * s; px += 14 * s) {
          const py = baseY + Math.sin((px / wavelength) * Math.PI * 2 + phase) * amplitude;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = rgba(accent, row % 3 === 0 ? 0.36 : 0.22);
        ctx.lineWidth = (row % 3 === 0 ? 4.5 : 2.6) * s;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      break;
    }
    case "stars": {
      for (let i = 0; i < 46; i += 1) {
        const cx = random() * width;
        const cy = random() * height;
        const radius = (6 + random() * 18) * s;
        const alpha = 0.28 + random() * 0.45;
        ctx.fillStyle = rgba(accent, alpha);
        if (i % 3 === 0) {
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 0.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          for (let point = 0; point < 8; point += 1) {
            const angle = (Math.PI / 4) * point - Math.PI / 2;
            const r = point % 2 === 0 ? radius : radius * 0.3;
            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            if (point === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
      }
      const items = 7;
      for (let i = 0; i < items; i += 1) {
        const cx = (i + 0.5) * (width / items) + (random() - 0.5) * 40 * s;
        const cy = (i % 2 === 0 ? height * 0.14 : height * 0.86) + (random() - 0.5) * 30 * s;
        drawFlower(
          ctx,
          cx,
          cy,
          (24 + random() * 12) * s,
          rgba(accent, 0.22),
          rgba(accent, 0.45),
          4,
          random() * Math.PI,
        );
      }
      break;
    }
    case "confetti": {
      const palette = [
        rgba(accent, 0.78),
        rgba(mixHex(accent, "#ffffff", 0.55), 0.85),
        rgba(mixHex(accent, "#000000", 0.2), 0.55),
        rgba(mixHex(accent, colors.bg, 0.55), 0.8),
      ];
      for (let i = 0; i < 68; i += 1) {
        const cx = random() * width;
        const cy = random() * height;
        const size = (8 + random() * 20) * s;
        const color = palette[Math.floor(random() * palette.length)];
        const rotation = random() * Math.PI;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotation);
        ctx.fillStyle = color;
        const shape = i % 4;
        if (shape === 0) {
          ctx.fillRect(-size / 2, -size / 4, size, size / 2);
        } else if (shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2);
          ctx.fill();
        } else if (shape === 2) {
          ctx.beginPath();
          ctx.moveTo(0, -size * 0.5);
          ctx.lineTo(size * 0.48, size * 0.4);
          ctx.lineTo(-size * 0.48, size * 0.4);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.ellipse(0, 0, size * 0.6, size * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      for (let i = 0; i < 16; i += 1) {
        ctx.strokeStyle = rgba(accent, 0.4);
        ctx.lineWidth = 2.5 * s;
        ctx.beginPath();
        const sx = random() * width;
        const sy = random() * height;
        ctx.arc(sx, sy, (10 + random() * 16) * s, random() * Math.PI, random() * Math.PI + 1.3);
        ctx.stroke();
      }
      break;
    }
    case "radial": {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        Math.min(width, height) * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72,
      );
      gradient.addColorStop(0, rgba(mixHex(colors.bg, "#ffffff", 0.38), 0.9));
      gradient.addColorStop(0.55, rgba(colors.bg, 0.15));
      gradient.addColorStop(1, rgba(mixHex(colors.bg, "#000000", 0.16), 0.55));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      const maxRadius = Math.hypot(width, height) / 2;
      for (let radius = 120 * s; radius < maxRadius; radius += 96 * s) {
        ctx.strokeStyle = rgba(accent, 0.1);
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 26; i += 1) {
        const angle = random() * Math.PI * 2;
        const distance = (120 + random() * Math.max(width, height) * 0.52) * 1;
        ctx.fillStyle = rgba(accent, 0.28);
        ctx.beginPath();
        ctx.arc(
          width / 2 + Math.cos(angle) * distance,
          height / 2 + Math.sin(angle) * distance,
          (2.5 + random() * 4) * s,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      break;
    }
    case "floral": {
      drawBranch(ctx, width * 0.02, height * 0.98, -1.15, 330 * s, 74 * s, 22 * s, s, accent);
      drawBranch(ctx, width * 0.98, height * 0.02, Math.PI - 1.15, 330 * s, 74 * s, 22 * s, s, accent);
      drawBranch(ctx, width * 0.02, height * 0.04, 0.85, 250 * s, 58 * s, 18 * s, s, accent);
      drawBranch(ctx, width * 0.98, height * 0.96, Math.PI + 0.85, 250 * s, 58 * s, 18 * s, s, accent);
      const clusters = [
        { x: width * 0.06, y: height * 0.06, r: 112 * s, petal: 0.62 },
        { x: width * 0.93, y: height * 0.1, r: 84 * s, petal: 0.5 },
        { x: width * 0.1, y: height * 0.92, r: 90 * s, petal: 0.48 },
        { x: width * 0.93, y: height * 0.93, r: 122 * s, petal: 0.62 },
      ];
      for (const cluster of clusters) {
        drawFlower(
          ctx,
          cluster.x,
          cluster.y,
          cluster.r,
          rgba(accent, cluster.petal),
          rgba(mixHex(accent, colors.bg, 0.45), 0.9),
          6,
          0.4,
        );
        drawFlower(
          ctx,
          cluster.x + cluster.r * 0.72,
          cluster.y + cluster.r * 0.34,
          cluster.r * 0.56,
          rgba(accent, cluster.petal * 0.82),
          rgba(mixHex(accent, colors.bg, 0.35), 0.85),
          5,
          1.1,
        );
        drawFlower(
          ctx,
          cluster.x - cluster.r * 0.34,
          cluster.y + cluster.r * 0.68,
          cluster.r * 0.42,
          rgba(accent, cluster.petal * 0.7),
          rgba(mixHex(accent, colors.bg, 0.28), 0.8),
          5,
          0.2,
        );
      }
      const scatter = [
        [0.5, 0.12],
        [0.14, 0.5],
        [0.86, 0.52],
        [0.48, 0.88],
        [0.68, 0.72],
        [0.3, 0.28],
      ];
      for (let i = 0; i < scatter.length; i += 1) {
        drawFlower(
          ctx,
          width * scatter[i][0],
          height * scatter[i][1],
          (24 + (i % 3) * 8) * s,
          rgba(accent, 0.36),
          rgba(mixHex(accent, colors.bg, 0.3), 0.7),
          i % 2 === 0 ? 5 : 4,
          i * 0.7,
        );
      }
      break;
    }
    case "leaves": {
      drawBranch(ctx, width * 0.08, height * 0.96, -1.32, 360 * s, 88 * s, 26 * s, s, accent);
      drawBranch(ctx, width * 0.92, height * 0.96, -1.82, 330 * s, 80 * s, 24 * s, s, accent);
      drawBranch(ctx, width * 0.5, height * 1.02, -Math.PI / 2, 320 * s, 74 * s, 22 * s, s, accent);
      drawBranch(ctx, width * 0.02, height * 0.28, 0.25, 250 * s, 62 * s, 20 * s, s, accent);
      drawBranch(ctx, width * 0.98, height * 0.3, Math.PI - 0.25, 240 * s, 60 * s, 19 * s, s, accent);
      break;
    }
  }

  ctx.restore();
}

export function fontOptions(): { value: CreativeFontId; label: string }[] {
  return CREATIVE_FONTS.map((font) => ({ value: font.id, label: font.label }));
}

export function patternOptions(): { value: CreativePatternId; label: string }[] {
  return CREATIVE_PATTERNS.map((pattern) => ({ value: pattern.id, label: pattern.label }));
}

export function formatScalePercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}
