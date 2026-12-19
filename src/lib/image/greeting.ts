import { AppError, mapError } from "../errors/AppError";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage } from "./decode";
import { canvasToBlob } from "./encode";
import {
  applyCreativeFont,
  clamp,
  createCanvas,
  drawImageFitted,
  drawMeasuredTextBlock,
  drawPatternBackground,
  ensureCreativeFonts,
  measureTextBlock,
  rgba,
  roundRectPath,
  type CreativeFontId,
  type CreativePatternId,
  type TextBlockLayout,
} from "./creative";

export type GreetingThemeId =
  | "elegant"
  | "floral-rose"
  | "sage"
  | "midnight"
  | "sunset"
  | "ocean"
  | "lavender"
  | "terracotta"
  | "mono"
  | "festive";

export type GreetingTheme = {
  id: GreetingThemeId;
  label: string;
  labelEn: string;
  pattern: CreativePatternId;
  bg: string;
  accent: string;
  ink: string;
};

export const GREETING_THEMES: GreetingTheme[] = [
  {
    id: "elegant",
    label: "Elegant",
    labelEn: "Elegant",
    pattern: "paper",
    bg: "#F3ECE0",
    accent: "#9A7B4F",
    ink: "#2B2620",
  },
  {
    id: "floral-rose",
    label: "Floral Rose",
    labelEn: "Floral Rose",
    pattern: "floral",
    bg: "#FBE4E8",
    accent: "#C24965",
    ink: "#46202A",
  },
  {
    id: "sage",
    label: "Sage",
    labelEn: "Sage",
    pattern: "leaves",
    bg: "#E3ECDF",
    accent: "#67835C",
    ink: "#243424",
  },
  {
    id: "midnight",
    label: "Midnight",
    labelEn: "Midnight",
    pattern: "stars",
    bg: "#101827",
    accent: "#D9B970",
    ink: "#F7F1E3",
  },
  {
    id: "sunset",
    label: "Sunset",
    labelEn: "Sunset",
    pattern: "waves",
    bg: "#FFE0C2",
    accent: "#E0643F",
    ink: "#44201A",
  },
  {
    id: "ocean",
    label: "Ocean",
    labelEn: "Ocean",
    pattern: "dots",
    bg: "#DCECF3",
    accent: "#2F7F9E",
    ink: "#12303D",
  },
  {
    id: "lavender",
    label: "Lavender",
    labelEn: "Lavender",
    pattern: "radial",
    bg: "#ECE4FA",
    accent: "#7F63C2",
    ink: "#302454",
  },
  {
    id: "terracotta",
    label: "Terracotta",
    labelEn: "Terracotta",
    pattern: "checks",
    bg: "#EDD0BA",
    accent: "#B2532F",
    ink: "#3B2116",
  },
  {
    id: "mono",
    label: "Mono",
    labelEn: "Mono",
    pattern: "grid",
    bg: "#F5F5F2",
    accent: "#1C1C1C",
    ink: "#141414",
  },
  {
    id: "festive",
    label: "Festive",
    labelEn: "Festive",
    pattern: "confetti",
    bg: "#7A1C2B",
    accent: "#F3C969",
    ink: "#FFF5E1",
  },
];

export type GreetingAspectId =
  | "square"
  | "portrait"
  | "story"
  | "landscape"
  | "custom";

export const GREETING_ASPECTS = [
  { id: "square", label: "1:1 · 1080 × 1080", width: 1080, height: 1080 },
  { id: "portrait", label: "4:5 · 1080 × 1350", width: 1080, height: 1350 },
  { id: "story", label: "9:16 · 1080 × 1920", width: 1080, height: 1920 },
  { id: "landscape", label: "16:9 · 1920 × 1080", width: 1920, height: 1080 },
  { id: "custom", label: "Kustom", width: 0, height: 0 },
] as const;

export const GREETING_MIN_SIZE = 256;
export const GREETING_MAX_SIZE = 4096;

export type GreetingBorderId =
  | "none"
  | "thin"
  | "double"
  | "dashed"
  | "dotted"
  | "thick"
  | "corners"
  | "ornate";

export const GREETING_BORDERS: {
  id: GreetingBorderId;
  label: string;
  labelEn: string;
}[] = [
  { id: "none", label: "Tanpa bingkai", labelEn: "No border" },
  { id: "thin", label: "Tipis", labelEn: "Thin" },
  { id: "double", label: "Ganda", labelEn: "Double" },
  { id: "dashed", label: "Putus-putus", labelEn: "Dashed" },
  { id: "dotted", label: "Titik", labelEn: "Dotted" },
  { id: "thick", label: "Tebal", labelEn: "Thick" },
  { id: "corners", label: "Sudut", labelEn: "Corners" },
  { id: "ornate", label: "Ornamen", labelEn: "Ornate" },
];

export type GreetingAlign = "left" | "center" | "right";

export type GreetingSettings = {
  themeId: GreetingThemeId;
  patternId: "theme" | CreativePatternId;
  aspectId: GreetingAspectId;
  customWidth: number;
  customHeight: number;
  label: string;
  title: string;
  body: string;
  footer: string;
  titleFont: CreativeFontId;
  bodyFont: CreativeFontId;
  labelSize: number;
  titleSize: number;
  bodySize: number;
  footerSize: number;
  align: GreetingAlign;
  uppercase: boolean;
  showQuote: boolean;
  padding: number;
  bgColor: string | null;
  accentColor: string | null;
  textColor: string | null;
  borderId: GreetingBorderId;
  photoDim: number;
  format: "png" | "jpeg";
  quality: number;
};

export function greetingOutputSize(settings: GreetingSettings): {
  width: number;
  height: number;
} {
  const preset = GREETING_ASPECTS.find(
    (item) => item.id === settings.aspectId,
  );
  if (preset && preset.width > 0) {
    return { width: preset.width, height: preset.height };
  }
  return {
    width: Math.round(
      clamp(settings.customWidth, GREETING_MIN_SIZE, GREETING_MAX_SIZE),
    ),
    height: Math.round(
      clamp(settings.customHeight, GREETING_MIN_SIZE, GREETING_MAX_SIZE),
    ),
  };
}

export function resolveGreetingTheme(settings: GreetingSettings): {
  bg: string;
  accent: string;
  ink: string;
  pattern: CreativePatternId;
} {
  const theme =
    GREETING_THEMES.find((item) => item.id === settings.themeId) ??
    GREETING_THEMES[0];
  return {
    bg: settings.bgColor ?? theme.bg,
    accent: settings.accentColor ?? theme.accent,
    ink: settings.textColor ?? theme.ink,
    pattern:
      settings.patternId === "theme" ? theme.pattern : settings.patternId,
  };
}

export type GreetingPhotoInput = {
  image: CanvasImageSource;
  width: number;
  height: number;
};

function drawGreetingBorder(
  ctx: CanvasRenderingContext2D,
  id: GreetingBorderId,
  width: number,
  height: number,
  color: string,
  s: number,
): void {
  if (id === "none") return;
  ctx.save();
  ctx.strokeStyle = rgba(color, 0.88);
  ctx.fillStyle = rgba(color, 0.9);
  ctx.lineCap = "butt";

  const strokeRect = (inset: number, lineWidth: number, radius = 0) => {
    roundRectPath(
      ctx,
      inset,
      inset,
      width - inset * 2,
      height - inset * 2,
      radius,
    );
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  switch (id) {
    case "thin":
      strokeRect(24 * s, 2.5 * s, 6 * s);
      break;
    case "double":
      strokeRect(22 * s, 3 * s, 4 * s);
      strokeRect(40 * s, 1.6 * s, 2 * s);
      break;
    case "dashed":
      ctx.setLineDash([17 * s, 12 * s]);
      strokeRect(27 * s, 3.2 * s, 4 * s);
      break;
    case "dotted":
      ctx.lineCap = "round";
      ctx.setLineDash([0.5 * s, 13 * s]);
      strokeRect(27 * s, 4.2 * s, 6 * s);
      break;
    case "thick":
      strokeRect(28 * s, 10 * s, 10 * s);
      break;
    case "corners": {
      const inset = 30 * s;
      const arm = 68 * s;
      ctx.lineWidth = 6 * s;
      ctx.lineCap = "square";
      const points: [number, number, number, number][] = [
        [inset, inset, 1, 1],
        [width - inset, inset, -1, 1],
        [inset, height - inset, 1, -1],
        [width - inset, height - inset, -1, -1],
      ];
      for (const [x, y, dx, dy] of points) {
        ctx.beginPath();
        ctx.moveTo(x + dx * arm, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * arm);
        ctx.stroke();
      }
      break;
    }
    case "ornate": {
      strokeRect(22 * s, 3 * s, 4 * s);
      strokeRect(40 * s, 1.4 * s, 2 * s);
      const diamond = (cx: number, cy: number, r: number) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      };
      for (const [cx, cy] of [
        [40 * s, 40 * s],
        [width - 40 * s, 40 * s],
        [40 * s, height - 40 * s],
        [width - 40 * s, height - 40 * s],
        [width / 2, 40 * s],
        [width / 2, height - 40 * s],
      ]) {
        diamond(cx, cy, 9 * s);
      }
      break;
    }
  }
  ctx.restore();
}

export function drawGreetingCanvas(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    height: number;
    settings: GreetingSettings;
    photo?: GreetingPhotoInput | null;
  },
): void {
  const { width, height, settings } = options;
  const theme = resolveGreetingTheme(settings);
  const s = Math.min(width, height) / 1080;

  drawPatternBackground(ctx, theme.pattern, 0, 0, width, height, {
    bg: theme.bg,
    accent: theme.accent,
    ink: theme.ink,
  });

  if (options.photo) {
    drawImageFitted(
      ctx,
      options.photo.image,
      options.photo.width,
      options.photo.height,
      0,
      0,
      width,
      height,
      { fit: "cover", zoom: 1, offsetX: 50, offsetY: 50 },
    );
    ctx.save();
    ctx.fillStyle = rgba(theme.bg, clamp(settings.photoDim, 0, 100) / 100);
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  drawGreetingBorder(ctx, settings.borderId, width, height, theme.accent, s);

  const padding = clamp(settings.padding, 32, 220) * s;
  const contentPad =
    settings.borderId === "none" ? padding : Math.max(padding, 58 * s);
  const innerX = contentPad;
  const innerY = contentPad;
  const innerW = Math.max(1, width - contentPad * 2);
  const innerH = Math.max(1, height - contentPad * 2);
  const align = settings.align;

  let contentTop = innerY;

  if (settings.showQuote) {
    const quoteSize = 150 * s;
    applyCreativeFont(ctx, "serif", quoteSize, 400);
    ctx.save();
    ctx.fillStyle = rgba(theme.accent, 0.9);
    ctx.textBaseline = "top";
    ctx.textAlign = align;
    const qx =
      align === "left"
        ? innerX - 6 * s
        : align === "center"
          ? width / 2
          : innerX + innerW + 6 * s;
    ctx.fillText("\u201C", qx, contentTop - 34 * s);
    ctx.restore();
    contentTop += 66 * s;
  }

  const labelText = settings.label.trim();
  const titleText = settings.title.trim();
  const bodyText = settings.body.trim();
  const footerText = settings.footer.trim();

  const labelLayout = labelText
    ? measureTextBlock(ctx, {
        text: labelText,
        x: innerX,
        y: 0,
        maxWidth: innerW,
        fontId: settings.bodyFont,
        fontSize: settings.labelSize * s,
        color: theme.accent,
        align,
        lineHeight: 1.3,
        weight: 600,
        uppercase: true,
      })
    : null;
  const titleLayout = titleText
    ? measureTextBlock(ctx, {
        text: titleText,
        x: innerX,
        y: 0,
        maxWidth: innerW,
        fontId: settings.titleFont,
        fontSize: settings.titleSize * s,
        color: theme.ink,
        align,
        lineHeight: 1.14,
        weight: 600,
        uppercase: settings.uppercase,
      })
    : null;

  const dividerGap = 20 * s;
  const dividerHeight = 4 * s;
  const dividerWidth = 64 * s;
  const hasDivider = Boolean(titleLayout && bodyText);

  const bodyLayout = bodyText
    ? measureTextBlock(ctx, {
        text: bodyText,
        x: innerX,
        y: 0,
        maxWidth: innerW,
        fontId: settings.bodyFont,
        fontSize: settings.bodySize * s,
        color: rgba(theme.ink, 0.92),
        align,
        lineHeight: 1.5,
        weight: 400,
        uppercase: settings.uppercase,
      })
    : null;
  const footerLayout = footerText
    ? measureTextBlock(ctx, {
        text: footerText,
        x: innerX,
        y: 0,
        maxWidth: innerW,
        fontId: settings.bodyFont,
        fontSize: settings.footerSize * s,
        color: rgba(theme.ink, 0.82),
        align,
        lineHeight: 1.35,
        weight: 500,
        uppercase: settings.uppercase,
      })
    : null;

  const blockGap = 18 * s;
  const blocks: {
    layout: TextBlockLayout;
    gapAfter: number;
    color: string;
    divider?: boolean;
  }[] = [];
  if (labelLayout) {
    blocks.push({
      layout: labelLayout,
      gapAfter: blockGap,
      color: theme.accent,
    });
  }
  if (titleLayout) {
    blocks.push({
      layout: titleLayout,
      gapAfter: hasDivider ? dividerGap : bodyLayout ? blockGap : 0,
      color: theme.ink,
    });
  }
  if (hasDivider) {
    blocks.push({
      layout: {
        lines: [],
        height: dividerHeight,
        lineHeight: dividerHeight,
        fontSize: 4 * s,
      },
      gapAfter: dividerGap,
      color: theme.accent,
      divider: true,
    });
  }
  if (bodyLayout) {
    blocks.push({
      layout: bodyLayout,
      gapAfter: 0,
      color: rgba(theme.ink, 0.92),
    });
  }

  const footerHeight = footerLayout ? footerLayout.height : 0;
  const footerReserve = footerLayout ? footerHeight + 26 * s : 0;
  const mainBottom = contentTop + Math.max(40 * s, innerH - (contentTop - innerY) - footerReserve);
  const available = mainBottom - contentTop;
  const totalHeight = blocks.reduce(
    (sum, block) => sum + block.layout.height + block.gapAfter,
    0,
  );
  const startY = contentTop + Math.max(0, (available - totalHeight) / 2);

  const anchorX =
    align === "left"
      ? innerX
      : align === "center"
        ? innerX + innerW / 2
        : innerX + innerW;

  let cursorY = startY;
  for (const block of blocks) {
    if (!block.divider) {
      drawMeasuredTextBlock(ctx, block.layout, {
        x: innerX,
        y: cursorY,
        maxWidth: innerW,
        align,
        color: block.color,
      });
    } else {
      ctx.save();
      ctx.fillStyle = block.color;
      roundRectPath(
        ctx,
        anchorX - dividerWidth / 2,
        cursorY,
        dividerWidth,
        dividerHeight,
        dividerHeight / 2,
      );
      ctx.fill();
      ctx.restore();
    }
    cursorY += block.layout.height + block.gapAfter;
  }

  if (footerLayout) {
    const footerY = height - contentPad - footerLayout.height;
    drawMeasuredTextBlock(ctx, footerLayout, {
      x: innerX,
      y: footerY,
      maxWidth: innerW,
      align,
      color: rgba(theme.ink, 0.82),
    });
  }
}

export type GreetingRenderResult = {
  blob: Blob;
  width: number;
  height: number;
  extension: "png" | "jpg";
};

export async function renderGreeting(
  photoFile: File | null,
  settings: GreetingSettings,
  signal: AbortSignal | undefined,
  onProgress: ProgressFn,
): Promise<GreetingRenderResult> {
  let photo: Awaited<ReturnType<typeof decodeImage>> | null = null;
  let canvas: HTMLCanvasElement | null = null;
  try {
    ensureNotAborted(signal);
    onProgress({ value: 8, label: "Menyiapkan font..." });
    await ensureCreativeFonts();
    ensureNotAborted(signal);

    if (photoFile) {
      onProgress({ value: 20, label: "Membaca foto latar..." });
      photo = await decodeImage(photoFile);
    }
    ensureNotAborted(signal);

    const { width, height } = greetingOutputSize(settings);
    const created = createCanvas(width, height);
    canvas = created.canvas;

    onProgress({ value: 45, label: "Menyusun kartu..." });
    drawGreetingCanvas(created.ctx, {
      width,
      height,
      settings,
      photo: photo
        ? { image: photo.source, width: photo.width, height: photo.height }
        : null,
    });
    ensureNotAborted(signal);

    onProgress({ value: 82, label: "Menyimpan gambar..." });
    const mime = settings.format === "jpeg" ? "image/jpeg" : "image/png";
    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/jpeg" ? clamp(settings.quality, 0.3, 0.95) : undefined,
    );
    onProgress({ value: 100, label: "Selesai" });
    return {
      blob,
      width,
      height,
      extension: mime === "image/png" ? "png" : "jpg",
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    if (error instanceof AppError) throw error;
    throw mapError(error);
  } finally {
    photo?.close();
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}
