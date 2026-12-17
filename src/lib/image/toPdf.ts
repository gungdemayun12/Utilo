import { PDFDocument } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage } from "./decode";
import { canvasToBlob } from "./encode";
import { drawResized } from "./decode";

export type PaperSize = "a4" | "f4" | "letter" | "image";
export type PageOrientation = "auto" | "portrait" | "landscape";
export type FitMode = "contain" | "cover";
export type PdfImageQuality = "high" | "balanced" | "small";

export type ImagesToPdfOptions = {
  paper: PaperSize;
  orientation: PageOrientation;
  margin: number;
  fit: FitMode;
  quality: PdfImageQuality;
  signal?: AbortSignal;
};

export type ImagesToPdfResult = {
  blob: Blob;
  pages: number;
};

export const PAPER_SIZES: Record<
  Exclude<PaperSize, "image">,
  { width: number; height: number; label: string }
> = {
  a4: { width: 595.28, height: 841.89, label: "A4" },
  f4: { width: 612, height: 936, label: "F4 / Folio" },
  letter: { width: 612, height: 792, label: "Letter" },
};

const QUALITY: Record<PdfImageQuality, number> = {
  high: 0.92,
  balanced: 0.84,
  small: 0.72,
};

export function buildPageSize(
  paper: PaperSize,
  orientation: PageOrientation,
  imageWidth: number,
  imageHeight: number,
): { width: number; height: number } {
  if (paper === "image") {
    return {
      width: Math.max(1, imageWidth),
      height: Math.max(1, imageHeight),
    };
  }

  const base = PAPER_SIZES[paper];
  const landscape =
    orientation === "landscape" ||
    (orientation === "auto" && imageWidth > imageHeight);

  return landscape
    ? { width: base.height, height: base.width }
    : { width: base.width, height: base.height };
}

export async function imagesToPdf(
  files: File[],
  options: ImagesToPdfOptions,
  onProgress: ProgressFn,
): Promise<ImagesToPdfResult> {
  if (files.length === 0) {
    throw new AppError(
      "UTI-016",
      tPick("Pilih minimal satu gambar.", "Select at least one image."),
    );
  }

  const output = await PDFDocument.create();
  output.setProducer("Utilo");
  output.setCreator("Utilo");
  output.setAuthor("");
  output.setSubject("");
  output.setKeywords([]);

  const quality = QUALITY[options.quality];

  try {
    for (let index = 0; index < files.length; index += 1) {
      ensureNotAborted(options.signal);
      const file = files[index];

      onProgress({
        value: (index / files.length) * 100,
        label: tPick(
          `Menyiapkan gambar ${index + 1} dari ${files.length}`,
          `Preparing image ${index + 1} of ${files.length}`,
        ),
      });

      let decoded;
      try {
        decoded = await decodeImage(file);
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

      try {
        const longest = Math.max(decoded.width, decoded.height);
        const workingMax = longest > 4000 ? 4000 : longest;
        const ratio = workingMax / longest;
        const drawWidth = Math.max(1, Math.round(decoded.width * ratio));
        const drawHeight = Math.max(1, Math.round(decoded.height * ratio));

        const canvas = drawResized(
          decoded.source,
          decoded.width,
          decoded.height,
          drawWidth,
          drawHeight,
          "#ffffff",
        );

        const jpegBlob = await canvasToBlob(canvas, "image/jpeg", quality);
        canvas.width = 1;
        canvas.height = 1;

        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const embedded = await output.embedJpg(jpegBytes);

        const page = buildPageSize(
          options.paper,
          options.orientation,
          decoded.width,
          decoded.height,
        );

        const margin =
          options.paper === "image"
            ? 0
            : Math.min(
                options.margin,
                Math.min(page.width, page.height) / 2 - 1,
              );

        const availableWidth = Math.max(1, page.width - margin * 2);
        const availableHeight = Math.max(1, page.height - margin * 2);
        const scale =
          options.fit === "cover"
            ? Math.max(availableWidth / embedded.width, availableHeight / embedded.height)
            : Math.min(availableWidth / embedded.width, availableHeight / embedded.height);

        const drawImageWidth = embedded.width * scale;
        const drawImageHeight = embedded.height * scale;

        const pageRef = output.addPage([page.width, page.height]);
        pageRef.drawImage(embedded, {
          x: (page.width - drawImageWidth) / 2,
          y: (page.height - drawImageHeight) / 2,
          width: drawImageWidth,
          height: drawImageHeight,
        });
      } finally {
        decoded.close();
      }
    }

    ensureNotAborted(options.signal);
    onProgress({ value: 96, label: tPick("Membuat PDF...", "Building PDF...") });
    const bytes = await output.save({ useObjectStreams: true });
    onProgress({
      value: 100,
      label: tPick("Menyiapkan hasil...", "Preparing output..."),
    });

    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages: output.getPageCount(),
    };
  } catch (error) {
    if (options.signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
