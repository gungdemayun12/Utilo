import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import {
  abortedError,
  ensureNotAborted,
  type ProgressFn,
} from "../types";
import { decodeImage } from "./decode";
import { canvasToBlob } from "./encode";
import {
  clamp,
  createCanvas,
  drawImageFitted,
  drawMeasuredTextBlock,
  drawPatternBackground,
  ensureCreativeFonts,
  measureTextBlock,
  mixHex,
  rgba,
  roundRectPath,
  type CreativeFontId,
  type CreativePatternId,
  type ImageFitMode,
} from "./creative";

export type CollageThemeId =
  | "maroon-floral"
  | "blush-floral"
  | "sage-botanical"
  | "navy-gold"
  | "sunset-pop"
  | "cream-minimal"
  | "mint-gingham"
  | "lavender-dream"
  | "terracotta-waves"
  | "midnight-film";

export type CollageTheme = {
  id: CollageThemeId;
  label: string;
  labelEn: string;
  pattern: CreativePatternId;
  bg: string;
  accent: string;
  ink: string;
};

export const COLLAGE_THEMES: CollageTheme[] = [
  {
    id: "maroon-floral",
    label: "Maroon Floral",
    labelEn: "Maroon Floral",
    pattern: "floral",
    bg: "#6D1F2C",
    accent: "#F2D6A2",
    ink: "#FFF7EA",
  },
  {
    id: "blush-floral",
    label: "Blush Floral",
    labelEn: "Blush Floral",
    pattern: "floral",
    bg: "#F7DFE1",
    accent: "#C96B7A",
    ink: "#4A2530",
  },
  {
    id: "sage-botanical",
    label: "Sage Botanical",
    labelEn: "Sage Botanical",
    pattern: "leaves",
    bg: "#DDE8D8",
    accent: "#5F7F5A",
    ink: "#26382A",
  },
  {
    id: "navy-gold",
    label: "Navy Gold",
    labelEn: "Navy Gold",
    pattern: "stripes",
    bg: "#13233F",
    accent: "#D9B46A",
    ink: "#FDF6E3",
  },
  {
    id: "sunset-pop",
    label: "Sunset Pop",
    labelEn: "Sunset Pop",
    pattern: "confetti",
    bg: "#FFD6A5",
    accent: "#E85D4A",
    ink: "#43202A",
  },
  {
    id: "cream-minimal",
    label: "Cream Minimal",
    labelEn: "Cream Minimal",
    pattern: "paper",
    bg: "#F6F0E5",
    accent: "#B08D57",
    ink: "#2E2A24",
  },
  {
    id: "mint-gingham",
    label: "Mint Gingham",
    labelEn: "Mint Gingham",
    pattern: "checks",
    bg: "#DFF3E7",
    accent: "#5BA58C",
    ink: "#1F3D33",
  },
  {
    id: "lavender-dream",
    label: "Lavender Dream",
    labelEn: "Lavender Dream",
    pattern: "stars",
    bg: "#E9E2F8",
    accent: "#8B6FC7",
    ink: "#33265C",
  },
  {
    id: "terracotta-waves",
    label: "Terracotta Waves",
    labelEn: "Terracotta Waves",
    pattern: "waves",
    bg: "#E9C2A9",
    accent: "#B4532F",
    ink: "#3D2318",
  },
  {
    id: "midnight-film",
    label: "Midnight Film",
    labelEn: "Midnight Film",
    pattern: "grid",
    bg: "#16181D",
    accent: "#E6C15C",
    ink: "#F4F1E6",
  },
];

export type CollageLayoutId =
  | "grid-2x2"
  | "grid-3x2"
  | "grid-2x3"
  | "grid-3x3"
  | "grid-4x2"
  | "strip-1x4"
  | "strip-2x3"
  | "strip-2x4"
  | "strip-3x3"
  | "custom";

export const COLLAGE_LAYOUTS: {
  id: CollageLayoutId;
  label: string;
  cols: number;
  rows: number;
}[] = [
  { id: "grid-2x2", label: "2 × 2", cols: 2, rows: 2 },
  { id: "grid-3x2", label: "3 × 2", cols: 3, rows: 2 },
  { id: "grid-2x3", label: "2 × 3", cols: 2, rows: 3 },
  { id: "grid-3x3", label: "3 × 3", cols: 3, rows: 3 },
  { id: "grid-4x2", label: "4 × 2", cols: 4, rows: 2 },
  { id: "strip-1x4", label: "Strip 1 × 4", cols: 1, rows: 4 },
  { id: "strip-2x3", label: "Strip 2 × 3", cols: 2, rows: 3 },
  { id: "strip-2x4", label: "Strip 2 × 4", cols: 2, rows: 4 },
  { id: "strip-3x3", label: "Strip 3 × 3", cols: 3, rows: 3 },
  { id: "custom", label: "Kustom", cols: 0, rows: 0 },
];

export type CollageCanvasId =
  | "square"
  | "portrait"
  | "story"
  | "tall"
  | "landscape"
  | "wide"
  | "custom";

export const COLLAGE_CANVAS_PRESETS = [
  { id: "square", label: "1:1 · 1080 × 1080", width: 1080, height: 1080 },
  { id: "portrait", label: "4:5 · 1080 × 1350", width: 1080, height: 1350 },
  { id: "story", label: "9:16 · 1080 × 1920", width: 1080, height: 1920 },
  { id: "tall", label: "9:20 · 1080 × 2400", width: 1080, height: 2400 },
  { id: "landscape", label: "5:4 · 1350 × 1080", width: 1350, height: 1080 },
  { id: "wide", label: "16:10 · 1600 × 1000", width: 1600, height: 1000 },
  { id: "custom", label: "Kustom", width: 0, height: 0 },
] as const;

export const COLLAGE_MIN_SIZE = 256;
export const COLLAGE_MAX_SIZE = 4096;
export const COLLAGE_MAX_CELLS = 16;
export const COLLAGE_MAX_GRID = 8;

export type CollageTextAlign = "left" | "center" | "right";

export type CollageSettings = {
  layoutId: CollageLayoutId;
  cols: number;
  rows: number;
  canvasId: CollageCanvasId;
  customWidth: number;
  customHeight: number;
  themeId: CollageThemeId;
  patternId: "theme" | CreativePatternId;
  bgColor: string | null;
  accentColor: string | null;
  textColor: string | null;
  padding: number;
  gap: number;
  radius: number;
  photoBorder: number;
  photoBorderColor: string;
  shadow: boolean;
  photoFit: ImageFitMode;
  title: string;
  caption: string;
  date: string;
  titleFont: CreativeFontId;
  captionFont: CreativeFontId;
  dateFont: CreativeFontId;
  titleSize: number;
  captionSize: number;
  dateSize: number;
  textAlign: CollageTextAlign;
  uppercase: boolean;
  titleAccent: boolean;
  format: "png" | "jpeg";
  quality: number;
};

export type CollagePhotoAdjustment = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

export const DEFAULT_COLLAGE_ADJUSTMENT: CollagePhotoAdjustment = {
  zoom: 1,
  offsetX: 50,
  offsetY: 50,
};

export function isCollageGridValid(cols: number, rows: number): boolean {
  return (
    Number.isInteger(cols) &&
    Number.isInteger(rows) &&
    cols >= 1 &&
    rows >= 1 &&
    cols <= COLLAGE_MAX_GRID &&
    rows <= COLLAGE_MAX_GRID &&
    cols * rows <= COLLAGE_MAX_CELLS
  );
}

export function getCollageGrid(settings: CollageSettings): {
  cols: number;
  rows: number;
} {
  const preset = COLLAGE_LAYOUTS.find((item) => item.id === settings.layoutId);
  if (preset && preset.cols > 0) return { cols: preset.cols, rows: preset.rows };
  return {
    cols: Math.round(clamp(settings.cols, 1, COLLAGE_MAX_GRID)),
    rows: Math.round(clamp(settings.rows, 1, COLLAGE_MAX_GRID)),
  };
}

export function collageOutputSize(settings: CollageSettings): {
  width: number;
  height: number;
} {
  const preset = COLLAGE_CANVAS_PRESETS.find(
    (item) => item.id === settings.canvasId,
  );
  if (preset && preset.width > 0) {
    return { width: preset.width, height: preset.height };
  }
  return {
    width: Math.round(
      clamp(settings.customWidth, COLLAGE_MIN_SIZE, COLLAGE_MAX_SIZE),
    ),
    height: Math.round(
      clamp(settings.customHeight, COLLAGE_MIN_SIZE, COLLAGE_MAX_SIZE),
    ),
  };
}

export function resolveCollageTheme(settings: CollageSettings): {
  bg: string;
  accent: string;
  ink: string;
  pattern: CreativePatternId;
} {
  const theme =
    COLLAGE_THEMES.find((item) => item.id === settings.themeId) ??
    COLLAGE_THEMES[0];
  return {
    bg: settings.bgColor ?? theme.bg,
    accent: settings.accentColor ?? theme.accent,
    ink: settings.textColor ?? theme.ink,
    pattern:
      settings.patternId === "theme" ? theme.pattern : settings.patternId,
  };
}

export type CollagePhotoInput = {
  image: CanvasImageSource;
  width: number;
  height: number;
  adjustment?: CollagePhotoAdjustment;
};

export type CollageCell = {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
};

type CollageSceneTheme = { bg: string; accent: string; ink: string };

function drawRule(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ruleWidth: number,
  height: number,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  roundRectPath(ctx, x, y, ruleWidth, height, height / 2);
  ctx.fill();
  ctx.restore();
}

function ruleX(
  align: CollageTextAlign,
  padding: number,
  width: number,
  ruleWidth: number,
): number {
  if (align === "left") return padding;
  if (align === "right") return width - padding - ruleWidth;
  return (width - ruleWidth) / 2;
}

export function drawCollageScene(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  settings: CollageSettings,
  photoCount: number,
): CollageCell[] {
  const theme = resolveCollageTheme(settings);
  const s = Math.min(width, height) / 1080;
  const p = settings.padding * s;
  const gap = settings.gap * s;
  const radius = settings.radius * s;
  const align = settings.textAlign;
  const innerW = Math.max(1, width - p * 2);

  drawPatternBackground(ctx, theme.pattern, 0, 0, width, height, {
    bg: theme.bg,
    accent: theme.accent,
    ink: theme.ink,
  });

  const titleText = settings.title.trim();
  const captionText = settings.caption.trim();
  const dateText = settings.date.trim();

  const titleLayout = titleText
    ? measureTextBlock(ctx, {
        text: titleText,
        x: p,
        y: 0,
        maxWidth: innerW,
        fontId: settings.titleFont,
        fontSize: settings.titleSize * s,
        color: theme.ink,
        align,
        lineHeight: 1.12,
        weight: 600,
        uppercase: settings.uppercase,
      })
    : null;
  const captionLayout = captionText
    ? measureTextBlock(ctx, {
        text: captionText,
        x: p,
        y: 0,
        maxWidth: innerW,
        fontId: settings.captionFont,
        fontSize: settings.captionSize * s,
        color: rgba(theme.ink, 0.88),
        align,
        lineHeight: 1.35,
        weight: 400,
        uppercase: settings.uppercase,
      })
    : null;
  const dateLayout = dateText
    ? measureTextBlock(ctx, {
        text: dateText,
        x: p,
        y: 0,
        maxWidth: innerW,
        fontId: settings.dateFont,
        fontSize: settings.dateSize * s,
        color: rgba(theme.ink, 0.86),
        align,
        lineHeight: 1.3,
        weight: 500,
        uppercase: settings.uppercase,
      })
    : null;

  const titleRuleGap = 14 * s;
  const titleRuleHeight = 4 * s;
  const titleRuleW = 72 * s;
  const headerSpacing = 12 * s;
  const headerGap = 22 * s;
  const footerRuleW = 44 * s;
  const footerRuleHeight = 3 * s;
  const footerRuleGap = 14 * s;
  const footerGap = 22 * s;

  let headerHeight = 0;
  if (titleLayout) {
    headerHeight += titleLayout.height;
    if (settings.titleAccent) headerHeight += titleRuleGap + titleRuleHeight;
  }
  if (captionLayout) {
    headerHeight += (titleLayout ? headerSpacing : 0) + captionLayout.height;
  }

  const footerHeight = dateLayout
    ? footerRuleHeight + footerRuleGap + dateLayout.height
    : 0;

  let cursorY = p;
  if (titleLayout) {
    drawMeasuredTextBlock(ctx, titleLayout, {
      x: p,
      y: cursorY,
      maxWidth: innerW,
      align,
      color: theme.ink,
    });
    cursorY += titleLayout.height;
    if (settings.titleAccent) {
      cursorY += titleRuleGap;
      drawRule(
        ctx,
        ruleX(align, p, width, titleRuleW),
        cursorY,
        titleRuleW,
        titleRuleHeight,
        theme.accent,
      );
      cursorY += titleRuleHeight;
    }
  }
  if (captionLayout) {
    cursorY += titleLayout ? headerSpacing : 0;
    drawMeasuredTextBlock(ctx, captionLayout, {
      x: p,
      y: cursorY,
      maxWidth: innerW,
      align,
      color: rgba(theme.ink, 0.88),
    });
  }

  if (dateLayout) {
    const footerTop = height - p - footerHeight;
    drawRule(
      ctx,
      ruleX(align, p, width, footerRuleW),
      footerTop,
      footerRuleW,
      footerRuleHeight,
      theme.accent,
    );
    drawMeasuredTextBlock(ctx, dateLayout, {
      x: p,
      y: footerTop + footerRuleHeight + footerRuleGap,
      maxWidth: innerW,
      align,
      color: rgba(theme.ink, 0.86),
    });
  }

  const gridTop = p + headerHeight + (headerHeight > 0 ? headerGap : 0);
  const gridBottom =
    height - p - footerHeight - (footerHeight > 0 ? footerGap : 0);
  const gridHeight = gridBottom - gridTop;
  const grid = getCollageGrid(settings);
  const cellCount = grid.cols * grid.rows;
  const cellW = (innerW - gap * (grid.cols - 1)) / grid.cols;
  const cellH = (gridHeight - gap * (grid.rows - 1)) / grid.rows;

  const cells: CollageCell[] = [];
  if (
    cellW > 1 &&
    cellH > 1 &&
    gridHeight > 1 &&
    photoCount > 0 &&
    cellCount > 0
  ) {
    const limit = Math.min(cellCount, photoCount);
    for (let index = 0; index < limit; index += 1) {
      const col = index % grid.cols;
      const row = Math.floor(index / grid.cols);
      cells.push({
        x: p + col * (cellW + gap),
        y: gridTop + row * (cellH + gap),
        w: cellW,
        h: cellH,
        radius,
      });
    }
  }
  return cells;
}

export function getCollageThemeColors(
  settings: CollageSettings,
): CollageSceneTheme {
  const theme = resolveCollageTheme(settings);
  return { bg: theme.bg, accent: theme.accent, ink: theme.ink };
}

export function drawCollagePhotoCell(
  ctx: CanvasRenderingContext2D,
  cell: CollageCell,
  photo: CollagePhotoInput,
  settings: CollageSettings,
  theme: CollageSceneTheme,
  scale: number,
): void {
  const borderW = settings.photoBorder * scale;
  const inset = Math.min(borderW, Math.min(cell.w, cell.h) / 4);
  const outerRadius = cell.radius;
  const innerX = cell.x + inset;
  const innerY = cell.y + inset;
  const innerW = cell.w - inset * 2;
  const innerH = cell.h - inset * 2;
  if (innerW <= 1 || innerH <= 1) return;

  const frameColor = settings.photoBorderColor;
  const containedBg = mixHex(theme.bg, theme.ink, 0.14);

  ctx.save();
  if (settings.shadow) {
    ctx.shadowColor = "rgba(10, 14, 12, 0.24)";
    ctx.shadowBlur = 22 * scale;
    ctx.shadowOffsetY = 9 * scale;
  }
  ctx.fillStyle = settings.photoFit === "contain" ? containedBg : frameColor;
  roundRectPath(ctx, cell.x, cell.y, cell.w, cell.h, outerRadius);
  ctx.fill();
  ctx.restore();

  if (settings.photoFit === "contain") {
    ctx.save();
    ctx.fillStyle = containedBg;
    roundRectPath(ctx, innerX, innerY, innerW, innerH, Math.max(0, outerRadius - inset));
    ctx.fill();
    ctx.restore();
  }

  const adjustment = photo.adjustment ?? DEFAULT_COLLAGE_ADJUSTMENT;
  drawImageFitted(
    ctx,
    photo.image,
    photo.width,
    photo.height,
    innerX,
    innerY,
    innerW,
    innerH,
    {
      fit: settings.photoFit,
      zoom: adjustment.zoom,
      offsetX: adjustment.offsetX,
      offsetY: adjustment.offsetY,
    },
    {
      x: innerX,
      y: innerY,
      w: innerW,
      h: innerH,
      r: Math.max(0, outerRadius - inset),
    },
  );
}

export function drawCollageCanvas(
  ctx: CanvasRenderingContext2D,
  options: {
    width: number;
    height: number;
    settings: CollageSettings;
    photos: CollagePhotoInput[];
  },
): void {
  const { width, height, settings, photos } = options;
  const scale = Math.min(width, height) / 1080;
  const cells = drawCollageScene(ctx, width, height, settings, photos.length);
  const theme = getCollageThemeColors(settings);
  cells.forEach((cell, index) => {
    const photo = photos[index];
    if (photo) {
      drawCollagePhotoCell(ctx, cell, photo, settings, theme, scale);
    }
  });
}

export type CollageRenderResult = {
  blob: Blob;
  width: number;
  height: number;
  extension: "png" | "jpg";
};

export async function renderCollage(
  photos: { file: File; adjustment?: CollagePhotoAdjustment }[],
  settings: CollageSettings,
  signal: AbortSignal | undefined,
  onProgress: ProgressFn,
): Promise<CollageRenderResult> {
  if (photos.length === 0) {
    throw new AppError(
      "UTI-002",
      tPick("Pilih minimal satu foto.", "Select at least one photo."),
    );
  }
  if (
    settings.layoutId === "custom" &&
    !isCollageGridValid(settings.cols, settings.rows)
  ) {
    throw new AppError(
      "UTI-002",
      tPick(
        "Kolom dan baris kustom tidak valid. Maksimal 16 sel.",
        "Custom columns and rows are invalid. Maximum 16 cells.",
      ),
    );
  }

  let canvas: HTMLCanvasElement | null = null;
  try {
    ensureNotAborted(signal);
    onProgress({ value: 4, label: "Menyiapkan font..." });
    await ensureCreativeFonts();
    ensureNotAborted(signal);

    const { width, height } = collageOutputSize(settings);
    const created = createCanvas(width, height);
    canvas = created.canvas;
    const { ctx } = created;

    onProgress({ value: 10, label: "Menyusun latar..." });
    const scale = Math.min(width, height) / 1080;
    const cellCount = getCollageGrid(settings).cols * getCollageGrid(settings).rows;
    const cells = drawCollageScene(
      ctx,
      width,
      height,
      settings,
      Math.min(photos.length, cellCount),
    );
    const theme = getCollageThemeColors(settings);

    const total = Math.min(cells.length, photos.length);
    for (let index = 0; index < total; index += 1) {
      ensureNotAborted(signal);
      const item = photos[index];
      onProgress({
        value: 12 + (index / Math.max(1, total)) * 68,
        label: `Memproses foto ${index + 1} dari ${total}...`,
      });
      const decoded = await decodeImage(item.file);
      try {
        ensureNotAborted(signal);
        drawCollagePhotoCell(
          ctx,
          cells[index],
          {
            image: decoded.source,
            width: decoded.width,
            height: decoded.height,
            adjustment: item.adjustment,
          },
          settings,
          theme,
          scale,
        );
      } finally {
        decoded.close();
      }
    }

    ensureNotAborted(signal);
    onProgress({ value: 86, label: "Menyimpan gambar..." });
    const mime = settings.format === "jpeg" ? "image/jpeg" : "image/png";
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
    if (canvas) {
      canvas.width = 1;
      canvas.height = 1;
    }
  }
}
