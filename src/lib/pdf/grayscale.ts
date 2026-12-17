import { PDFDocument } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { canvasToImage } from "./pdfjs";
import { openPdfDocument, type PDFDocumentProxy } from "./pdfjs";

export type GrayscaleTone = "grayscale" | "high-contrast";

export type GrayscaleOptions = {
  tone: GrayscaleTone;
  dpi: number;
  quality: number;
  keepTextLayer?: boolean;
};

export type GrayscaleResult = {
  blob: Blob;
  pages: number;
  dpi: number;
};

/**
 * Mengubah PDF berwarna menjadi hitam-putih.
 *
 * Cara kerjanya: tiap halaman dirender ke kanvas, pikselnya dinormalkan
 * menjadi abu-abu (atau ambang hitam-putih keras untuk `high-contrast`),
 * lalu halaman baru disusun kembali pada ukuran aslinya. Teks pada hasil
 * berupa gambar, jadi lapisan teks tidak ikut terbawa.
 */
export async function convertPdfToGrayscale(
  file: File,
  options: GrayscaleOptions,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<GrayscaleResult> {
  let source: PDFDocumentProxy | null = null;

  try {
    source = await openPdfDocument(file);
    const total = source.numPages;
    if (total < 1) throw new AppError("UTI-005");

    const output = await PDFDocument.create();
    const scale = Math.min(Math.max(options.dpi, 72), 300) / 72;

    for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
      ensureNotAborted(signal);

      const page = await source.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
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

      if (!applyTone(context, canvas.width, canvas.height, options.tone)) {
        throw new AppError("UTI-016");
      }

      const blob = await canvasToImage(
        canvas,
        options.quality >= 0.9 ? "image/png" : "image/jpeg",
        options.quality,
      );

      const bytes = new Uint8Array(await blob.arrayBuffer());
      const embedded =
        blob.type === "image/png"
          ? await output.embedPng(bytes)
          : await output.embedJpg(bytes);

      const placed = output.addPage([base.width, base.height]);
      placed.drawImage(embedded, {
        x: 0,
        y: 0,
        width: base.width,
        height: base.height,
      });

      canvas.width = 1;
      canvas.height = 1;

      onProgress({
        value: (pageNumber / total) * 92,
        label: tPick(
          `Menghitung halaman ${pageNumber} dari ${total}`,
          `Processing page ${pageNumber} of ${total}`,
        ),
      });
    }

    ensureNotAborted(signal);
    output.setProducer("Utilo");
    output.setCreator("Utilo");
    output.setAuthor("");
    output.setSubject("");
    output.setKeywords([]);
    onProgress({ value: 96, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    const bytes = await output.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages: total,
      dpi: Math.round(scale * 72),
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await source?.destroy().catch(() => undefined);
  }
}

function applyTone(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  tone: GrayscaleTone,
): boolean {
  try {
    const image = context.getImageData(0, 0, width, height);
    const data = image.data;

    for (let index = 0; index < data.length; index += 4) {
      const r = data[index];
      const g = data[index + 1];
      const b = data[index + 2];
      // Luma Rec. 601, sama seperti konversi hitam-putih di aplikasi cetak.
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const value = tone === "high-contrast" ? (luma < 150 ? 0 : 255) : luma;

      data[index] = value;
      data[index + 1] = value;
      data[index + 2] = value;
    }

    context.putImageData(image, 0, 0);
    return true;
  } catch {
    return false;
  }
}
