import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { decodeImage } from "../image/decode";
import { readPdfInfo } from "../pdf/pdfjs";
import type { DeviceLimits } from "../validation/limits";
import {
  createFileId,
  type DocKind,
  type SourceFile,
  validateDocBasics,
  validateImageBasics,
  validateImageDimensions,
  validatePdfBasics,
  verifyFileSignature,
} from "../validation/files";

export type PdfSourceOptions = {
  /**
   * Terima PDF terenkripsi walau halamannya belum bisa dibaca.
   * Dipakai oleh alat yang memang menangani PDF terkunci.
   */
  allowLocked?: boolean;
};

export async function buildPdfSource(
  file: File,
  limits: DeviceLimits,
  options: PdfSourceOptions = {},
): Promise<SourceFile> {
  validatePdfBasics(file, limits);
  await verifyFileSignature(file, "pdf", file.name);

  let info: Awaited<ReturnType<typeof readPdfInfo>> | null = null;
  try {
    info = await readPdfInfo(file);
  } catch (error) {
    const locked = error instanceof AppError && error.code === "UTI-003";
    if (!(options.allowLocked && locked)) throw error;
  }

  if (info && info.pages > limits.pdfMaxPages) {
    throw new AppError(
      "UTI-006",
      tPick(
        `"${file.name}" punya ${info.pages} halaman. Batas ${limits.pdfMaxPages} halaman.`,
        `"${file.name}" has ${info.pages} pages. Limit is ${limits.pdfMaxPages} pages.`,
      ),
    );
  }

  return {
    id: createFileId(),
    file,
    kind: "pdf",
    name: file.name,
    size: file.size,
    pages: info?.pages,
    width: info?.firstPageWidth,
    height: info?.firstPageHeight,
  };
}

export async function buildImageSource(file: File): Promise<SourceFile> {
  validateImageBasics(file);
  await verifyFileSignature(file, "image", file.name);

  let decoded;
  try {
    decoded = await decodeImage(file);
  } catch (error) {
    if (error instanceof AppError) {
      throw new AppError(
        error.code,
        tPick(
          `"${file.name}" tidak bisa dibaca. ${error.message}`,
          `"${file.name}" could not be read. ${error.message}`,
        ),
      );
    }
    throw error;
  }

  const width = decoded.width;
  const height = decoded.height;
  decoded.close();
  validateImageDimensions(file.name, width, height);

  return {
    id: createFileId(),
    file,
    kind: "image",
    name: file.name,
    size: file.size,
    width,
    height,
    previewUrl: URL.createObjectURL(file),
  };
}

export function revokeSourcePreview(source: SourceFile): void {
  if (source.previewUrl) {
    URL.revokeObjectURL(source.previewUrl);
  }
}

const DOC_DETAIL: Record<DocKind, string> = {
  docx: "Word DOCX",
  pptx: "PowerPoint PPTX",
  xlsx: "Excel XLSX",
  csv: "CSV",
  json: "JSON",
  text: "Teks",
};

export async function buildDocSource(
  file: File,
  kind: DocKind,
): Promise<SourceFile> {
  validateDocBasics(file, kind);
  await verifyFileSignature(file, kind, file.name);

  return {
    id: createFileId(),
    file,
    kind,
    name: file.name,
    size: file.size,
    detail: DOC_DETAIL[kind],
  };
}
