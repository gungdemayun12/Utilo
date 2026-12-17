import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type PageThumb, type ProgressFn } from "../types";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export type PdfInfo = {
  pages: number;
  firstPageWidth: number;
  firstPageHeight: number;
};

async function openDocument(file: File): Promise<PDFDocumentProxy> {
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    throw new AppError("UTI-004");
  }

  try {
    return await pdfjs.getDocument({
      data: bytes,
      isEvalSupported: false,
      useWorkerFetch: false,
      useSystemFonts: true,
    }).promise;
  } catch (error) {
    throw mapError(error);
  }
}

export async function readPdfInfo(file: File): Promise<PdfInfo> {
  let document: PDFDocumentProxy | null = null;

  try {
    document = await openDocument(file);

    if (document.numPages < 1) {
      throw new AppError("UTI-005");
    }

    const firstPage = await document.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });
    firstPage.cleanup();

    return {
      pages: document.numPages,
      firstPageWidth: viewport.width,
      firstPageHeight: viewport.height,
    };
  } finally {
    await document?.destroy().catch(() => undefined);
  }
}

function fitCanvas(
  page: PDFPageProxy,
  desiredWidth: number,
): { viewport: ReturnType<PDFPageProxy["getViewport"]> } {
  const base = page.getViewport({ scale: 1 });
  const scale = desiredWidth / base.width;
  return { viewport: page.getViewport({ scale }) };
}

export async function canvasToJpeg(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob> {
  return canvasToImage(canvas, "image/jpeg", quality);
}

export async function canvasToImage(
  canvas: HTMLCanvasElement,
  mime: "image/jpeg" | "image/png",
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new AppError("UTI-016"));
      },
      mime,
      mime === "image/png" ? undefined : quality,
    );
  });
}

export async function renderThumbnails(
  file: File,
  onProgress: ProgressFn,
  signal?: AbortSignal,
  desiredWidth = 148,
  maxPages?: number,
): Promise<PageThumb[]> {
  let document: PDFDocumentProxy | null = null;
  const thumbs: PageThumb[] = [];

  try {
    document = await openDocument(file);
    const total = document.numPages;
    const last =
      typeof maxPages === "number" ? Math.min(total, Math.max(1, maxPages)) : total;

    for (let pageNumber = 1; pageNumber <= last; pageNumber += 1) {
      ensureNotAborted(signal);

      const page = await document.getPage(pageNumber);
      const { viewport } = fitCanvas(page, desiredWidth);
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

      thumbs.push({
        pageNumber,
        dataUrl: canvas.toDataURL("image/jpeg", 0.68),
        width: canvas.width,
        height: canvas.height,
      });

      canvas.width = 1;
      canvas.height = 1;

      onProgress({
        value: (pageNumber / last) * 100,
        label: tPick(
          `Menyiapkan halaman ${pageNumber} dari ${last}`,
          `Preparing page ${pageNumber} of ${last}`,
        ),
      });
    }

    return thumbs;
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await document?.destroy().catch(() => undefined);
  }
}

export type RenderedPageImage = {
  pageNumber: number;
  blob: Blob;
  width: number;
  height: number;
};

export async function renderPdfPagesToJpeg(
  file: File,
  options: {
    dpi: number;
    quality: number;
    pages: number[];
    format?: "jpeg" | "png";
  },
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<RenderedPageImage[]> {
  let document: PDFDocumentProxy | null = null;
  const output: RenderedPageImage[] = [];

  try {
    document = await openDocument(file);
    const total = options.pages.length;

    for (let index = 0; index < options.pages.length; index += 1) {
      ensureNotAborted(signal);
      const pageNumber = options.pages[index];
      const page = await document.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const requestedScale = options.dpi / 72;
      const maxScale = 16000 / Math.max(base.width, base.height);
      const scale = Math.min(requestedScale, maxScale);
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

      const format = options.format ?? "jpeg";
      const blob = await canvasToImage(
        canvas,
        format === "png" ? "image/png" : "image/jpeg",
        options.quality,
      );
      output.push({
        pageNumber,
        blob,
        width: canvas.width,
        height: canvas.height,
      });

      canvas.width = 1;
      canvas.height = 1;

      onProgress({
        value: ((index + 1) / total) * 100,
        label: tPick(
          `Merender halaman ${index + 1} dari ${total}`,
          `Rendering page ${index + 1} of ${total}`,
        ),
      });
    }

    return output;
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    await document?.destroy().catch(() => undefined);
  }
}

export { openDocument as openPdfDocument };
export type { PDFDocumentProxy };
