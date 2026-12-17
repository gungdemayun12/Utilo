// Signature canvas utilities — coordinate math, rendering, export.

export type Point = { x: number; y: number; pressure: number };
export type Stroke = Point[];

export type InkColor = "black" | "blue" | "dark-blue" | "red";
export type BrushSize = "thin" | "medium" | "thick";

export const INK_HEX: Record<InkColor, string> = {
  black: "#1a1a18",
  blue: "#1d4ed8",
  "dark-blue": "#1e3a5f",
  red: "#b91c1c",
};

export const BRUSH_WIDTH: Record<BrushSize, number> = {
  thin: 1.8,
  medium: 2.8,
  thick: 4.2,
};

export function strokesAreEmpty(strokes: Stroke[]): boolean {
  return strokes.every((s) => s.length === 0);
}

/** Render all strokes onto a canvas context with smooth bezier curves. */
export function renderStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  color: InkColor,
  brushSize: BrushSize,
): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK_HEX[color];

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    ctx.beginPath();
    const base = BRUSH_WIDTH[brushSize];

    if (stroke.length === 1 && stroke[0]) {
      // Single dot
      ctx.arc(stroke[0].x, stroke[0].y, base / 2, 0, Math.PI * 2);
      ctx.fillStyle = INK_HEX[color];
      ctx.fill();
      continue;
    }

    // Smooth the stroke with bezier interpolation
    const pts = stroke;
    if (!pts[0]) continue;
    ctx.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < pts.length - 1; i++) {
      const curr = pts[i];
      const next = pts[i + 1];
      if (!curr || !next) continue;
      const midX = (curr.x + next.x) / 2;
      const midY = (curr.y + next.y) / 2;
      // Vary lineWidth slightly with pressure for natural feel
      const w = base * (curr.pressure * 0.6 + 0.7);
      ctx.lineWidth = Math.max(0.5, w);
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
    const last = pts[pts.length - 1];
    if (last) ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }
}

/** Export the drawn area (tight crop around strokes) as a PNG Blob. */
export async function exportSignatureBlob(
  canvas: HTMLCanvasElement,
  strokes: Stroke[],
  _color: InkColor,
  brushSize: BrushSize,
  targetWidth: number,
): Promise<Blob> {
  // Find bounding box of all strokes with padding
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const stroke of strokes) {
    for (const pt of stroke) {
      if (pt.x < minX) minX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y > maxY) maxY = pt.y;
    }
  }

  const pad = BRUSH_WIDTH[brushSize] * 2 + 4;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(canvas.width, maxX + pad);
  maxY = Math.min(canvas.height, maxY + pad);

  const srcW = maxX - minX;
  const srcH = maxY - minY;

  if (srcW <= 0 || srcH <= 0) {
    // Fallback: export full canvas
    return canvasToPngBlob(canvas);
  }

  // Scale to targetWidth maintaining aspect ratio
  const scale = targetWidth / srcW;
  const outW = Math.round(srcW * scale);
  const outH = Math.round(srcH * scale);

  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.drawImage(canvas, minX, minY, srcW, srcH, 0, 0, outW, outH);
  return canvasToPngBlob(out);
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to export PNG"));
    }, "image/png");
  });
}

/** Remove near-white pixels (for uploaded signature photos). */
export function removeWhiteBackground(
  imgData: ImageData,
  threshold = 220,
): ImageData {
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] ?? 255;
    const g = data[i + 1] ?? 255;
    const b = data[i + 2] ?? 255;
    if (r >= threshold && g >= threshold && b >= threshold) {
      data[i + 3] = 0; // transparent
    }
  }
  return imgData;
}

/** Render text in cursive style as a signature onto a canvas, return trimmed PNG Blob. */
export async function renderTextSignature(
  text: string,
  color: InkColor,
  fontFamily: string,
  fontSize: number,
): Promise<Blob> {
  const family = `"${fontFamily}", cursive`;

  // Canvas silently falls back when the face is not ready, so wait for it.
  if (typeof document !== "undefined" && document.fonts) {
    try {
      await document.fonts.load(`${fontSize}px ${family}`, text);
      await document.fonts.ready;
    } catch {
      // Fall back to the generic cursive stack if loading is unsupported.
    }
  }

  const tmpCanvas = document.createElement("canvas");
  tmpCanvas.width = Math.max(600, text.length * fontSize * 0.65);
  tmpCanvas.height = fontSize * 2.5;
  const ctx = tmpCanvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  ctx.font = `${fontSize}px ${family}`;
  ctx.fillStyle = INK_HEX[color];
  ctx.textBaseline = "middle";
  ctx.fillText(text, 20, tmpCanvas.height / 2);

  // Crop to content
  const measured = ctx.measureText(text);
  const textW = Math.ceil(measured.width) + 40;
  const textH = tmpCanvas.height;

  const out = document.createElement("canvas");
  out.width = textW;
  out.height = textH;
  const outCtx = out.getContext("2d");
  if (!outCtx) throw new Error("Canvas context unavailable");
  outCtx.drawImage(tmpCanvas, 0, 0, textW, textH, 0, 0, textW, textH);

  return canvasToPngBlob(out);
}
