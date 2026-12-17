import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { openPdfDocument, type PDFDocumentProxy } from "./pdfjs";

export type ChangedRegion = {
  /** Kotak dalam persen terhadap halaman (0..1), dari kiri atas. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 0..1, bagian piksel yang berbeda di dalam kotak. */
  density: number;
};

export type PageComparison = {
  pageNumber: number;
  status: "same" | "different" | "added" | "removed";
  /** 0..1, 1 berarti identik. */
  similarity: number;
  pixelsDifferent: number;
  regions: ChangedRegion[];
  textA: string;
  textB: string;
  textSimilarity: number;
};

export type PdfComparison = {
  pagesA: number;
  pagesB: number;
  pages: PageComparison[];
  differentPages: number;
  identicalPages: number;
  similarity: number;
};

export type CompareOptions = {
  /** Lebar thumbnail yang dirender, dalam px. */
  width?: number;
  signal?: AbortSignal;
};

/**
 * Membandingkan dua PDF di sisi klien: tiap halaman dirender ke thumbnail
 * kecil lalu pikselnya dihitung, sekaligus teks per halaman dibandingkan
 * dengan jarak Levenshtein. Hasilnya menemukan halaman mana yang berubah dan
 * area mana yang paling berbeda.
 */
export async function comparePdfs(
  fileA: File,
  fileB: File,
  options: CompareOptions = {},
  onProgress?: ProgressFn,
): Promise<PdfComparison> {
  const signal = options.signal;
  const width = Math.min(Math.max(options.width ?? 220, 120), 400);

  let docA: PDFDocumentProxy | null = null;
  let docB: PDFDocumentProxy | null = null;

  try {
    docA = await openPdfDocument(fileA);
    docB = await openPdfDocument(fileB);

    const pagesA = docA.numPages;
    const pagesB = docB.numPages;
    const total = Math.max(pagesA, pagesB);
    if (total === 0) throw new AppError("UTI-005");

    const pages: PageComparison[] = [];

    for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
      ensureNotAborted(signal);

      const hasA = pageNumber <= pagesA;
      const hasB = pageNumber <= pagesB;

      const textA = hasA ? await readPageText(docA, pageNumber) : "";
      const textB = hasB ? await readPageText(docB, pageNumber) : "";

      if (!hasA || !hasB) {
        pages.push({
          pageNumber,
          status: hasA ? "removed" : "added",
          similarity: 0,
          pixelsDifferent: 0,
          regions: [],
          textA,
          textB,
          textSimilarity: 0,
        });
        onProgress?.({
          value: (pageNumber / total) * 100,
          label: tPick(
            `Membandingkan halaman ${pageNumber} dari ${total}`,
            `Comparing page ${pageNumber} of ${total}`,
          ),
        });
        continue;
      }

      const bitmapA = await renderPageBitmap(docA, pageNumber, width);
      const bitmapB = await renderPageBitmap(docB, pageNumber, width);

      const diff = diffBitmaps(bitmapA, bitmapB);
      const textSimilarity = textDistance(textA, textB);

      const status =
        diff.pixelsDifferent === 0 && textSimilarity > 0.999 ? "same" : "different";

      pages.push({
        pageNumber,
        status,
        similarity: diff.similarity,
        pixelsDifferent: diff.pixelsDifferent,
        regions: diff.regions,
        textA,
        textB,
        textSimilarity,
      });

      onProgress?.({
        value: (pageNumber / total) * 100,
        label: tPick(
          `Membandingkan halaman ${pageNumber} dari ${total}`,
          `Comparing page ${pageNumber} of ${total}`,
        ),
      });
    }

    const differentPages = pages.filter((page) => page.status !== "same").length;
    const visual = pages.filter((page) => page.status !== "added" && page.status !== "removed");
    const similarity =
      visual.length > 0
        ? visual.reduce((sum, page) => sum + page.similarity, 0) / visual.length
        : 0;

    return {
      pagesA,
      pagesB,
      pages,
      differentPages,
      identicalPages: pages.length - differentPages,
      similarity,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await docA?.destroy().catch(() => undefined);
    await docB?.destroy().catch(() => undefined);
  }
}

async function readPageText(
  document: PDFDocumentProxy,
  pageNumber: number,
): Promise<string> {
  const page = await document.getPage(pageNumber);
  const content = await page.getTextContent();
  page.cleanup();

  const parts: string[] = [];
  for (const item of content.items) {
    if ("str" in item) parts.push(item.str);
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

type Bitmap = {
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

async function renderPageBitmap(
  document: PDFDocumentProxy,
  pageNumber: number,
  targetWidth: number,
): Promise<Bitmap> {
  const page = await document.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const scale = targetWidth / base.width;
  const viewport = page.getViewport({ scale });

  const canvas = window.document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const context = canvas.getContext("2d");
  if (!context) throw new AppError("UTI-016");

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: context,
    viewport,
    background: "#ffffff",
  }).promise;

  page.cleanup();

  const image = context.getImageData(0, 0, canvas.width, canvas.height);

  canvas.width = 1;
  canvas.height = 1;

  return { width: image.width, height: image.height, data: image.data };
}

const GRID = 8;
const PIXEL_THRESHOLD = 28;

function diffBitmaps(a: Bitmap, b: Bitmap): {
  similarity: number;
  pixelsDifferent: number;
  regions: ChangedRegion[];
} {
  const width = Math.min(a.width, b.width);
  const height = Math.min(a.height, b.height);

  if (width === 0 || height === 0) {
    return { similarity: 0, pixelsDifferent: 0, regions: [] };
  }

  const cellW = Math.max(1, Math.floor(width / GRID));
  const cellH = Math.max(1, Math.floor(height / GRID));
  const bins = new Float64Array(GRID * GRID);
  const totals = new Float64Array(GRID * GRID);

  let pixelsDifferent = 0;
  const sizeMismatch =
    Math.abs(a.width - b.width) * a.height + Math.abs(a.height - b.height) * b.width;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const indexA = (y * a.width + x) * 4;
      const indexB = (y * b.width + x) * 4;

      const lumaA =
        0.299 * a.data[indexA] + 0.587 * a.data[indexA + 1] + 0.114 * a.data[indexA + 2];
      const lumaB =
        0.299 * b.data[indexB] + 0.587 * b.data[indexB + 1] + 0.114 * b.data[indexB + 2];

      if (Math.abs(lumaA - lumaB) <= PIXEL_THRESHOLD) continue;

      pixelsDifferent += 1;

      const row = Math.min(GRID - 1, Math.floor(y / cellH));
      const column = Math.min(GRID - 1, Math.floor(x / cellW));
      bins[row * GRID + column] += 1;
    }
  }

  for (let row = 0; row < GRID; row += 1) {
    const yTop = row * cellH;
    const yBottom = Math.min(height, (row + 1) * cellH);
    for (let column = 0; column < GRID; column += 1) {
      const xLeft = column * cellW;
      const xRight = Math.min(width, (column + 1) * cellW);
      totals[row * GRID + column] = Math.max(0, (yBottom - yTop) * (xRight - xLeft));
    }
  }

  const regions: ChangedRegion[] = [];

  for (let row = 0; row < GRID; row += 1) {
    for (let column = 0; column < GRID; column += 1) {
      const index = row * GRID + column;
      const count = bins[index];
      const total = totals[index];
      if (total === 0 || count === 0) continue;

      const density = count / total;
      if (density < 0.02) continue;

      regions.push({
        x: column / GRID,
        y: row / GRID,
        width: 1 / GRID,
        height: 1 / GRID,
        density,
      });
    }
  }

  regions.sort((left, right) => right.density - left.density);

  const totalPixels = width * height;
  const similarity = Math.max(
    0,
    1 - (pixelsDifferent + sizeMismatch) / Math.max(1, totalPixels + sizeMismatch),
  );

  return {
    similarity,
    pixelsDifferent,
    regions: regions.slice(0, 24),
  };
}

/** 0..1, 1 berarti sama persis. */
export function textDistance(a: string, b: string): number {
  if (a === b) return 1;
  const maxLength = Math.max(a.length, b.length);
  if (maxLength === 0) return 1;
  if (maxLength > 4000) {
    // Dokumen sangat panjang: cukup bandingkan awal, tengah, dan akhir.
    const slice = (text: string) =>
      `${text.slice(0, 1200)}|${text.slice(1200, 2800)}|${text.slice(-1200)}`;
    return textDistance(slice(a), slice(b));
  }

  const previous = new Uint32Array(b.length + 1);
  const current = new Uint32Array(b.length + 1);

  for (let index = 0; index <= b.length; index += 1) previous[index] = index;

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost,
      );
    }
    previous.set(current);
  }

  return 1 - previous[b.length] / maxLength;
}
