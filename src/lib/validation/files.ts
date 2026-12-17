import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { LIMITS, type DeviceLimits } from "./limits";

export type FileKind = "pdf" | "image";

export type SourceFile = {
  id: string;
  file: File;
  kind: FileKind;
  name: string;
  size: number;
  pages?: number;
  width?: number;
  height?: number;
  previewUrl?: string;
};

export const PDF_ACCEPT = "application/pdf,.pdf";
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";

export const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function createFileId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `file-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
  );
}

export function isImageFile(file: File): boolean {
  if (IMAGE_MIME_TYPES.has(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function validatePdfBasics(file: File, limits: DeviceLimits): void {
  if (!isPdfFile(file)) {
    throw new AppError(
      "UTI-002",
      tPick(`"${file.name}" bukan PDF.`, `"${file.name}" is not a PDF.`),
    );
  }

  if (file.size <= 0) {
    throw new AppError(
      "UTI-004",
      tPick(`"${file.name}" kosong (0 byte).`, `"${file.name}" is empty (0 bytes).`),
    );
  }

  if (file.size > limits.pdfMaxBytes) {
    const limitMb = Math.round(limits.pdfMaxBytes / (1024 * 1024));
    throw new AppError(
      "UTI-001",
      tPick(
        `"${file.name}" terlalu besar. Batas PDF ${limitMb} MB.`,
        `"${file.name}" is too large. PDF limit is ${limitMb} MB.`,
      ),
    );
  }
}

export function validateImageBasics(file: File): void {
  if (!isImageFile(file)) {
    throw new AppError(
      "UTI-002",
      tPick(
        `"${file.name}" bukan format gambar yang didukung. Gunakan JPG, PNG, atau WebP.`,
        `"${file.name}" is not a supported image format. Use JPG, PNG, or WebP.`,
      ),
    );
  }

  if (file.size <= 0) {
    throw new AppError(
      "UTI-007",
      tPick(`"${file.name}" kosong (0 byte).`, `"${file.name}" is empty (0 bytes).`),
    );
  }

  if (file.size > LIMITS.imageMaxBytes) {
    throw new AppError(
      "UTI-008",
      tPick(
        `"${file.name}" terlalu besar. Batas gambar 25 MB.`,
        `"${file.name}" is too large. Image limit is 25 MB.`,
      ),
    );
  }
}

const MAX_IMAGE_SIDE = 16_384;
const MAX_IMAGE_PIXELS = 100_000_000;

export function validateImageDimensions(
  fileName: string,
  width: number,
  height: number,
): void {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new AppError(
      "UTI-007",
      tPick(
        `"${fileName}" memiliki dimensi gambar tidak valid.`,
        `"${fileName}" has invalid image dimensions.`,
      ),
    );
  }

  if (
    width > MAX_IMAGE_SIDE ||
    height > MAX_IMAGE_SIDE ||
    width * height > MAX_IMAGE_PIXELS
  ) {
    throw new AppError(
      "UTI-008",
      tPick(
        `"${fileName}" memiliki resolusi terlalu besar (${width} x ${height} px). Maksimal 16.384 px per sisi atau 100 MP.`,
        `"${fileName}" resolution is too large (${width} x ${height} px). Maximum is 16,384 px per side or 100 MP.`,
      ),
    );
  }
}

export async function verifyFileSignature(
  file: Blob,
  kind: FileKind,
  fileName = "file",
): Promise<void> {
  const sliceSize = kind === "pdf" ? 1024 : 16;
  let bytes: Uint8Array;
  try {
    const buffer = await file.slice(0, sliceSize).arrayBuffer();
    bytes = new Uint8Array(buffer);
  } catch {
    throw new AppError(kind === "pdf" ? "UTI-004" : "UTI-007");
  }

  if (kind === "pdf") {
    // PDF specification allows %PDF- within the first 1024 bytes.
    const limit = Math.min(bytes.length - 5, 1019);
    for (let i = 0; i <= limit; i += 1) {
      if (
        bytes[i] === 0x25 && // %
        bytes[i + 1] === 0x50 && // P
        bytes[i + 2] === 0x44 && // D
        bytes[i + 3] === 0x46 && // F
        bytes[i + 4] === 0x2d // -
      ) {
        return;
      }
    }
    throw new AppError(
      "UTI-002",
      tPick(
        `"${fileName}" bukan berkas PDF yang valid (header PDF tidak ditemukan).`,
        `"${fileName}" is not a valid PDF file (missing PDF header).`,
      ),
    );
  }

  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 && // F
    bytes[8] === 0x57 && // W
    bytes[9] === 0x45 && // E
    bytes[10] === 0x42 && // B
    bytes[11] === 0x50; // P

  if (!isJpeg && !isPng && !isWebp) {
    throw new AppError(
      "UTI-002",
      tPick(
        `"${fileName}" bukan gambar JPG, PNG, atau WebP yang valid.`,
        `"${fileName}" is not a valid JPG, PNG, or WebP image.`,
      ),
    );
  }
}

export function validateBatch(files: File[]): void {
  if (files.length > LIMITS.imageMaxCount) {
    throw new AppError(
      "UTI-006",
      tPick(
        `Maksimal ${LIMITS.imageMaxCount} gambar sekali proses.`,
        `Maximum of ${LIMITS.imageMaxCount} images per batch.`,
      ),
    );
  }

  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > LIMITS.batchMaxBytes) {
    throw new AppError(
      "UTI-001",
      tPick(
        "Total file terlalu besar. Proses dalam beberapa batch.",
        "Total file size is too large. Process in smaller batches.",
      ),
    );
  }
}

export function totalBytes(files: { size: number }[]): number {
  return files.reduce((sum, file) => sum + file.size, 0);
}

export function totalPages(files: { pages?: number }[]): number {
  return files.reduce((sum, file) => sum + (file.pages ?? 0), 0);
}
