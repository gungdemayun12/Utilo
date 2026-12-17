import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { openPdfDocument, type PDFDocumentProxy } from "./pdfjs";

function toBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "application/pdf" });
}

async function loadDocument(file: File): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
  } catch (error) {
    throw mapError(error);
  }
}

function stampMetadata(document: PDFDocument): void {
  document.setProducer("Utilo");
  document.setCreator("Utilo");
  document.setAuthor("");
  document.setSubject("");
  document.setKeywords([]);
}

export async function rotatePdfPages(
  file: File,
  pageNumbers: number[],
  angle: 90 | 180 | 270,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<Blob> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const targets = new Set(
    pageNumbers.length > 0
      ? pageNumbers
      : Array.from({ length: total }, (_, index) => index + 1),
  );

  try {
    const pages = document.getPages();
    for (let index = 0; index < pages.length; index += 1) {
      ensureNotAborted(signal);
      const pageNumber = index + 1;
      if (!targets.has(pageNumber)) continue;

      const page = pages[index];
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angle) % 360));

      onProgress({
        value: ((index + 1) / pages.length) * 90,
        label: tPick(
          `Memutar halaman ${pageNumber} dari ${pages.length}`,
          `Rotating page ${pageNumber} of ${pages.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 96, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return toBlob(bytes);
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export async function deletePdfPages(
  file: File,
  pageNumbers: number[],
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; kept: number }> {
  const source = await loadDocument(file);
  const total = source.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const removing = new Set(pageNumbers);
  const keepIndices = Array.from({ length: total }, (_, index) => index).filter(
    (index) => !removing.has(index + 1),
  );

  if (keepIndices.length === 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Semua halaman dipilih untuk dihapus. Sisakan minimal satu halaman.",
        "All pages are selected for deletion. Keep at least one page.",
      ),
    );
  }

  try {
    ensureNotAborted(signal);
    onProgress({ value: 20, label: tPick("Membaca halaman...", "Reading pages...") });
    const output = await PDFDocument.create();
    const copied = await output.copyPages(source, keepIndices);

    for (const page of copied) {
      output.addPage(page);
    }

    ensureNotAborted(signal);
    stampMetadata(output);
    onProgress({ value: 85, label: tPick("Menyusun PDF baru...", "Building new PDF...") });
    const bytes = await output.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), kept: keepIndices.length };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type PageNumberPosition = "bottom-center" | "bottom-right" | "top-right";
export type PageNumberFormat = "number" | "page-number" | "number-of-total";

export type PageNumberOptions = {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startAt: number;
  fontSize: number;
  margin: number;
};

function pageNumberLabel(
  format: PageNumberFormat,
  value: number,
  total: number,
): string {
  if (format === "page-number") return tPick(`Halaman ${value}`, `Page ${value}`);
  if (format === "number-of-total") return `${value} / ${total}`;
  return String(value);
}

export async function addPdfPageNumbers(
  file: File,
  options: PageNumberOptions,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  try {
    const font = await document.embedFont(StandardFonts.Helvetica);
    const pages = document.getPages();

    for (let index = 0; index < pages.length; index += 1) {
      ensureNotAborted(signal);
      const page = pages[index];
      const { width, height } = page.getSize();
      const value = options.startAt + index;
      const label = pageNumberLabel(options.format, value, total + options.startAt - 1);
      const textWidth = font.widthOfTextAtSize(label, options.fontSize);

      let x = options.margin;
      let y = options.margin;

      if (options.position === "bottom-center") {
        x = (width - textWidth) / 2;
      } else if (options.position === "bottom-right") {
        x = width - textWidth - options.margin;
      } else {
        x = width - textWidth - options.margin;
        y = height - options.margin - options.fontSize;
      }

      page.drawText(label, {
        x,
        y,
        size: options.fontSize,
        font,
        color: rgb(0.24, 0.23, 0.21),
        opacity: 0.85,
      });

      onProgress({
        value: ((index + 1) / pages.length) * 92,
        label: tPick(
          `Menambahkan nomor halaman ${index + 1} dari ${pages.length}`,
          `Adding page number ${index + 1} of ${pages.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 97, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), pages: total };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type WatermarkSize = "small" | "medium" | "large";

export type WatermarkOptions = {
  text: string;
  opacity: number;
  angle: 0 | 45 | -45;
  size: WatermarkSize;
};

const WATERMARK_FRACTION: Record<WatermarkSize, number> = {
  small: 0.045,
  medium: 0.07,
  large: 0.1,
};

export async function addPdfWatermark(
  file: File,
  options: WatermarkOptions,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const text = options.text.trim();
  if (!text) {
    throw new AppError(
      "UTI-016",
      tPick("Isi teks watermark terlebih dahulu.", "Enter watermark text first."),
    );
  }

  try {
    const font = await document.embedFont(StandardFonts.HelveticaBold);
    const pages = document.getPages();
    const theta = (options.angle * Math.PI) / 180;

    for (let index = 0; index < pages.length; index += 1) {
      ensureNotAborted(signal);
      const page = pages[index];
      const { width, height } = page.getSize();
      const fontSize = Math.max(
        14,
        Math.round(Math.min(width, height) * WATERMARK_FRACTION[options.size]),
      );
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const centerX = width / 2;
      const centerY = height / 2;

      const x =
        centerX - (textWidth / 2) * Math.cos(theta) + (fontSize / 2) * Math.sin(theta);
      const y =
        centerY - (textWidth / 2) * Math.sin(theta) - (fontSize / 2) * Math.cos(theta);

      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.06, 0.42, 0.29),
        opacity: options.opacity,
        rotate: degrees(options.angle),
      });

      onProgress({
        value: ((index + 1) / pages.length) * 92,
        label: tPick(
          `Menambahkan watermark ${index + 1} dari ${pages.length}`,
          `Adding watermark ${index + 1} of ${pages.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 97, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), pages: total };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type CropPercent = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export async function reorderPdfPages(
  file: File,
  order: number[],
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const source = await loadDocument(file);
  const total = source.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const unique = new Set(order);
  if (
    order.length === 0 ||
    unique.size !== order.length ||
    order.some((page) => !Number.isInteger(page) || page < 1 || page > total)
  ) {
    throw new AppError(
      "UTI-016",
      tPick("Urutan halaman tidak valid.", "Invalid page order."),
    );
  }

  try {
    ensureNotAborted(signal);
    onProgress({ value: 20, label: tPick("Menyusun halaman...", "Arranging pages...") });
    const output = await PDFDocument.create();
    const copied = await output.copyPages(
      source,
      order.map((page) => page - 1),
    );

    for (let index = 0; index < copied.length; index += 1) {
      ensureNotAborted(signal);
      output.addPage(copied[index]);
      onProgress({
        value: 20 + ((index + 1) / copied.length) * 68,
        label: tPick(
          `Menyalin halaman ${index + 1} dari ${copied.length}`,
          `Copying page ${index + 1} of ${copied.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(output);
    onProgress({ value: 94, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await output.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), pages: copied.length };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

function mapCropToPageRotation(
  crop: CropPercent,
  angle: number,
): CropPercent {
  const normalized = ((angle % 360) + 360) % 360;

  if (normalized === 90) {
    return {
      left: crop.top,
      top: crop.right,
      right: crop.bottom,
      bottom: crop.left,
    };
  }

  if (normalized === 180) {
    return {
      left: crop.right,
      top: crop.bottom,
      right: crop.left,
      bottom: crop.top,
    };
  }

  if (normalized === 270) {
    return {
      left: crop.bottom,
      top: crop.left,
      right: crop.top,
      bottom: crop.right,
    };
  }

  return crop;
}

export async function cropPdfPages(
  file: File,
  crop: CropPercent,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const safe = {
    top: Math.min(45, Math.max(0, crop.top)),
    right: Math.min(45, Math.max(0, crop.right)),
    bottom: Math.min(45, Math.max(0, crop.bottom)),
    left: Math.min(45, Math.max(0, crop.left)),
  };

  if (safe.left + safe.right >= 90 || safe.top + safe.bottom >= 90) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Area pangkas terlalu kecil. Kurangi margin di salah satu sisi.",
        "Crop area is too small. Reduce margins on one or more sides.",
      ),
    );
  }

  try {
    const pages = document.getPages();
    for (let index = 0; index < pages.length; index += 1) {
      ensureNotAborted(signal);
      const page = pages[index];
      const box = page.getCropBox();
      const rotated = mapCropToPageRotation(safe, page.getRotation().angle);

      const x = box.x + (box.width * rotated.left) / 100;
      const y = box.y + (box.height * rotated.bottom) / 100;
      const width = box.width * (1 - (rotated.left + rotated.right) / 100);
      const height = box.height * (1 - (rotated.top + rotated.bottom) / 100);

      page.setCropBox(x, y, width, height);
      page.setMediaBox(x, y, width, height);

      onProgress({
        value: ((index + 1) / pages.length) * 92,
        label: tPick(
          `Memangkas halaman ${index + 1} dari ${pages.length}`,
          `Cropping page ${index + 1} of ${pages.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 97, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), pages: total };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type PdfTextResult = {
  text: string;
  pages: number;
  characters: number;
  emptyPages: number[];
};

export async function extractPdfText(
  file: File,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<PdfTextResult> {
  let document: PDFDocumentProxy | null = null;

  try {
    document = await openPdfDocument(file);
    const total = document.numPages;
    const pageTexts: string[] = [];
    const emptyPages: number[] = [];

    for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
      ensureNotAborted(signal);
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();

      let line = "";
      const lines: string[] = [];

      for (const item of content.items) {
        if (!("str" in item)) continue;
        const str = item.str;

        if (item.hasEOL) {
          lines.push(line.trimEnd());
          line = "";
          continue;
        }

        if (
          line.length > 0 &&
          str.length > 0 &&
          !line.endsWith(" ") &&
          !/^\s/.test(str) &&
          /[A-Za-z0-9,.;:!?)]$/.test(line) &&
          /^[A-Za-z0-9("']/.test(str)
        ) {
          line += " ";
        }

        line += str;
      }

      if (line.length > 0) lines.push(line.trimEnd());

      const text = lines.join("\n").trim();
      if (text.length === 0) emptyPages.push(pageNumber);
      pageTexts.push(text);
      page.cleanup();

      onProgress({
        value: (pageNumber / total) * 92,
        label: tPick(
          `Membaca teks halaman ${pageNumber} dari ${total}`,
          `Reading text from page ${pageNumber} of ${total}`,
        ),
      });
    }

    const text = pageTexts.join("\n\n");
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      text,
      pages: total,
      characters: text.length,
      emptyPages,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await document?.destroy().catch(() => undefined);
  }
}

export type SignaturePosition =
  | "bottom-right"
  | "bottom-left"
  | "bottom-center"
  | "top-right"
  | "top-left";

export type SignatureSize = "small" | "medium" | "large";

export type SignatureOptions = {
  position: SignaturePosition;
  size: SignatureSize;
  pages: number[];
};

const SIGNATURE_WIDTH_FRACTION: Record<SignatureSize, number> = {
  small: 0.16,
  medium: 0.26,
  large: 0.38,
};

const SIGNATURE_MARGIN = 36;

export function signatureWidthFraction(size: SignatureSize): number {
  return SIGNATURE_WIDTH_FRACTION[size];
}

export async function addPdfSignature(
  file: File,
  signature: File,
  options: SignatureOptions,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const targets = new Set(
    options.pages.length > 0
      ? options.pages.filter((page) => page >= 1 && page <= total)
      : Array.from({ length: total }, (_, index) => index + 1),
  );

  if (targets.size === 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Tidak ada halaman yang cocok untuk ditandatangani.",
        "No matching page to sign.",
      ),
    );
  }

  let image;
  try {
    const bytes = await signature.arrayBuffer();
    const isPng =
      signature.type === "image/png" || /\.png$/i.test(signature.name);
    image = isPng
      ? await document.embedPng(bytes)
      : await document.embedJpg(bytes);
  } catch (error) {
    throw mapError(error);
  }

  try {
    const pages = document.getPages();
    const fraction = SIGNATURE_WIDTH_FRACTION[options.size];

    for (let index = 0; index < pages.length; index += 1) {
      ensureNotAborted(signal);
      const pageNumber = index + 1;
      if (!targets.has(pageNumber)) continue;

      const page = pages[index];
      const { width, height } = page.getSize();
      const imageWidth = width * fraction;
      const imageHeight = imageWidth * (image.height / image.width);

      let x = width - imageWidth - SIGNATURE_MARGIN;
      let y = SIGNATURE_MARGIN;

      if (options.position === "bottom-left") {
        x = SIGNATURE_MARGIN;
      } else if (options.position === "bottom-center") {
        x = (width - imageWidth) / 2;
      } else if (options.position === "top-left") {
        x = SIGNATURE_MARGIN;
        y = height - imageHeight - SIGNATURE_MARGIN;
      } else if (options.position === "top-right") {
        y = height - imageHeight - SIGNATURE_MARGIN;
      }

      page.drawImage(image, { x, y, width: imageWidth, height: imageHeight });

      onProgress({
        value: ((index + 1) / pages.length) * 92,
        label: tPick(
          `Menempelkan tanda tangan di halaman ${pageNumber}`,
          `Placing signature on page ${pageNumber}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 97, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return { blob: toBlob(bytes), pages: targets.size };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type RedactBox = {
  /** Left edge as a fraction of page width (0..1). */
  x: number;
  /** Top edge as a fraction of page height (0..1), measured from the top. */
  y: number;
  /** Box width as a fraction of page width (0..1). */
  width: number;
  /** Box height as a fraction of page height (0..1). */
  height: number;
};

export async function redactPdfPages(
  file: File,
  boxes: Record<number, RedactBox[]>,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number; boxes: number }> {
  const document = await loadDocument(file);
  const total = document.getPageCount();
  if (total === 0) throw new AppError("UTI-005");

  const normalized: { page: number; box: RedactBox }[] = [];

  for (const [key, list] of Object.entries(boxes)) {
    const page = Number(key);
    if (!Number.isInteger(page) || page < 1 || page > total) continue;
    for (const box of list) {
      if (!(box.width > 0) || !(box.height > 0)) continue;
      normalized.push({ page, box });
    }
  }

  if (normalized.length === 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Gambar minimal satu blok sensor sebelum menyimpan.",
        "Draw at least one redaction box before saving.",
      ),
    );
  }

  try {
    onProgress({
      value: 20,
      label: tPick("Menyiapkan blok sensor...", "Preparing redaction boxes..."),
    });
    const pages = document.getPages();

    for (let index = 0; index < normalized.length; index += 1) {
      ensureNotAborted(signal);
      const { page, box } = normalized[index];
      const target = pages[page - 1];
      const { width, height } = target.getSize();

      const boxWidth = Math.min(box.width, 1 - box.x) * width;
      const boxHeight = Math.min(box.height, 1 - box.y) * height;
      const x = box.x * width;
      const y = height - box.y * height - boxHeight;

      target.drawRectangle({
        x,
        y,
        width: boxWidth,
        height: boxHeight,
        color: rgb(0, 0, 0),
      });

      onProgress({
        value: 20 + ((index + 1) / normalized.length) * 72,
        label: tPick(
          `Menutup area ${index + 1} dari ${normalized.length}`,
          `Covering area ${index + 1} of ${normalized.length}`,
        ),
      });
    }

    ensureNotAborted(signal);
    stampMetadata(document);
    onProgress({ value: 96, label: tPick("Menyiapkan PDF...", "Building PDF...") });
    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const touched = new Set(normalized.map((item) => item.page)).size;
    return { blob: toBlob(bytes), pages: touched, boxes: normalized.length };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
