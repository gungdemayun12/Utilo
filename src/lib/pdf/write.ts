import { PDFDocument } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { validateCompressionTarget } from "../image/compress";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import {
  canvasToJpeg,
  openPdfDocument,
  type PDFDocumentProxy,
} from "./pdfjs";

export type CompressPdfMode = "sharp" | "balanced" | "small" | "text";

export type CompressPdfOptions = {
  mode: CompressPdfMode;
  targetBytes?: number;
  signal?: AbortSignal;
  onProgress: ProgressFn;
};

export type CompressPdfResult = {
  blob: Blob;
  pages: number;
  attempts: number;
  targetMet: boolean | undefined;
  keptText: boolean;
  /** True when compression could not beat the original, so the original bytes are returned. */
  usedOriginal: boolean;
};

type RasterPreset = {
  scale: number;
  quality: number;
};

const PRESETS: Record<Exclude<CompressPdfMode, "text">, RasterPreset> = {
  sharp: { scale: 1.5, quality: 0.82 },
  balanced: { scale: 1.25, quality: 0.72 },
  small: { scale: 1, quality: 0.55 },
};

const MAX_ATTEMPTS = 5;

function setUtiloMetadata(document: PDFDocument): void {
  document.setProducer("Utilo");
  document.setCreator("Utilo");
  document.setAuthor("");
  document.setSubject("");
  document.setKeywords([]);
}

async function loadPdfLib(file: File): Promise<PDFDocument> {
  try {
    const bytes = await file.arrayBuffer();
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (error) {
    throw mapError(error);
  }
}

function toBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: "application/pdf" });
}

async function rasterizePdf(
  source: PDFDocumentProxy,
  preset: RasterPreset,
  attempt: number,
  totalAttempts: number,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<{ blob: Blob; pages: number }> {
  const output = await PDFDocument.create();
  const total = source.numPages;

  for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
    ensureNotAborted(signal);

    const page = await source.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: preset.scale });

    const canvas = document.createElement("canvas");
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

    const jpegBlob = await canvasToJpeg(canvas, preset.quality);
    const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
    const embedded = await output.embedJpg(jpegBytes);
    const outputPage = output.addPage([base.width, base.height]);
    outputPage.drawImage(embedded, {
      x: 0,
      y: 0,
      width: base.width,
      height: base.height,
    });

    canvas.width = 1;
    canvas.height = 1;

    const attemptBase = (attempt - 1) / totalAttempts;
    const pageShare = (pageNumber / total) / totalAttempts;
    onProgress({
      value: (attemptBase + pageShare) * 100,
      label:
        totalAttempts > 1
          ? tPick(
              `Percobaan ${attempt} dari ${totalAttempts}, halaman ${pageNumber} dari ${total}`,
              `Attempt ${attempt} of ${totalAttempts}, page ${pageNumber} of ${total}`,
            )
          : tPick(
              `Memproses halaman ${pageNumber} dari ${total}`,
              `Processing page ${pageNumber} of ${total}`,
            ),
    });
  }

  setUtiloMetadata(output);
  const bytes = await output.save({ useObjectStreams: true });
  return { blob: toBlob(bytes), pages: output.getPageCount() };
}

export async function compressPdf(
  file: File,
  options: CompressPdfOptions,
): Promise<CompressPdfResult> {
  const { mode, targetBytes, signal, onProgress } = options;
  validateCompressionTarget(targetBytes, file.size);

  if (mode === "text") {
    onProgress({ value: 12, label: tPick("Membaca PDF...", "Reading PDF...") });
    const document = await loadPdfLib(file);
    ensureNotAborted(signal);
    onProgress({
      value: 55,
      label: tPick(
        "Menyimpan ulang tanpa mengubah teks...",
        "Re-saving while preserving text...",
      ),
    });
    setUtiloMetadata(document);
    const bytes = await document.save({ useObjectStreams: true });
    ensureNotAborted(signal);
    onProgress({
      value: 100,
      label: tPick("Menyiapkan hasil...", "Preparing output..."),
    });

    const blob = toBlob(bytes);
    const usedOriginal = blob.size >= file.size;
    const finalBlob = usedOriginal ? file : blob;
    return {
      blob: finalBlob,
      pages: document.getPageCount(),
      attempts: 1,
      targetMet: targetBytes ? finalBlob.size <= targetBytes : undefined,
      keptText: true,
      usedOriginal,
    };
  }

  const preset = PRESETS[mode];
  const totalAttempts = targetBytes ? MAX_ATTEMPTS : 1;
  let scale = preset.scale;
  let quality = preset.quality;
  let best: { blob: Blob; pages: number } | null = null;
  let attempt = 0;

  let source: PDFDocumentProxy | null = null;

  try {
    source = await openPdfDocument(file);

    while (attempt < totalAttempts) {
      attempt += 1;
      ensureNotAborted(signal);

      const result = await rasterizePdf(
        source,
        { scale, quality },
        attempt,
        totalAttempts,
        onProgress,
        signal,
      );

      if (!best || result.blob.size < best.blob.size) {
        best = result;
      }

      if (!targetBytes || result.blob.size <= targetBytes) break;

      scale = Math.max(0.6, scale * 0.82);
      quality = Math.max(0.3, quality - 0.11);
    }

    if (!best) throw new AppError("UTI-016");

    onProgress({
      value: 100,
      label: tPick("Menyiapkan hasil...", "Preparing output..."),
    });

    const usedOriginal = best.blob.size >= file.size;
    const finalBlob = usedOriginal ? file : best.blob;

    return {
      blob: finalBlob,
      pages: best.pages,
      attempts: attempt,
      targetMet: targetBytes ? finalBlob.size <= targetBytes : undefined,
      keptText: false,
      usedOriginal,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await source?.destroy().catch(() => undefined);
  }
}

export type MergeResult = {
  blob: Blob;
  pages: number;
};

export async function mergePdfFiles(
  files: File[],
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<MergeResult> {
  if (files.length < 2) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Pilih minimal dua PDF untuk digabung.",
        "Select at least two PDFs to merge.",
      ),
    );
  }

  const merged = await PDFDocument.create();
  let pages = 0;

  try {
    for (let index = 0; index < files.length; index += 1) {
      ensureNotAborted(signal);
      const file = files[index];
      onProgress({
        value: (index / files.length) * 100,
        label: tPick(
          `Menggabung ${index + 1} dari ${files.length}: ${file.name}`,
          `Merging ${index + 1} of ${files.length}: ${file.name}`,
        ),
      });

      let source: PDFDocument;
      try {
        source = await PDFDocument.load(await file.arrayBuffer(), {
          updateMetadata: false,
        });
      } catch (error) {
        const mapped = mapError(error);
        throw new AppError(
          mapped.code,
          tPick(
            `"${file.name}" tidak bisa dibaca. ${mapped.message}`,
            `"${file.name}" could not be read. ${mapped.message}`,
          ),
        );
      }

      const copied = await merged.copyPages(source, source.getPageIndices());
      for (const page of copied) {
        merged.addPage(page);
        pages += 1;
      }
    }

    ensureNotAborted(signal);
    setUtiloMetadata(merged);
    onProgress({
      value: 96,
      label: tPick("Menyatukan berkas...", "Joining files..."),
    });
    const bytes = await merged.save({ useObjectStreams: true });
    onProgress({
      value: 100,
      label: tPick("Menyiapkan hasil...", "Preparing output..."),
    });
    return { blob: toBlob(bytes), pages };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export async function extractPdfPages(
  file: File,
  pageNumbers: number[],
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<Blob> {
  const source = await loadPdfLib(file);

  try {
    if (source.getPageCount() === 0) throw new AppError("UTI-005");
    ensureNotAborted(signal);

    const output = await PDFDocument.create();
    const indices = pageNumbers.map((page) => page - 1);
    const copied = await output.copyPages(source, indices);

    onProgress({
      value: 40,
      label: tPick("Menyusun halaman...", "Arranging pages..."),
    });

    for (const page of copied) {
      output.addPage(page);
    }

    ensureNotAborted(signal);
    setUtiloMetadata(output);
    onProgress({
      value: 80,
      label: tPick("Membuat PDF...", "Building PDF..."),
    });
    const bytes = await output.save({ useObjectStreams: true });
    onProgress({
      value: 100,
      label: tPick("Menyiapkan hasil...", "Preparing output..."),
    });
    return toBlob(bytes);
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

export type SinglePagePdf = {
  pageNumber: number;
  blob: Blob;
};

export async function splitIntoSinglePages(
  file: File,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<SinglePagePdf[]> {
  const source = await loadPdfLib(file);
  const total = source.getPageCount();

  if (total === 0) throw new AppError("UTI-005");

  const output: SinglePagePdf[] = [];

  try {
    for (let pageNumber = 1; pageNumber <= total; pageNumber += 1) {
      ensureNotAborted(signal);
      const single = await PDFDocument.create();
      const [copied] = await single.copyPages(source, [pageNumber - 1]);
      single.addPage(copied);
      setUtiloMetadata(single);
      const bytes = await single.save({ useObjectStreams: true });
      output.push({ pageNumber, blob: toBlob(bytes) });
      onProgress({
        value: (pageNumber / total) * 100,
        label: tPick(
          `Memisah halaman ${pageNumber} dari ${total}`,
          `Splitting page ${pageNumber} of ${total}`,
        ),
      });
    }

    return output;
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
