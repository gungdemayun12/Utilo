import { getActiveLocale, type Locale } from "../i18n/locale";

export type ErrorCode =
  | "UTI-001"
  | "UTI-002"
  | "UTI-003"
  | "UTI-004"
  | "UTI-005"
  | "UTI-006"
  | "UTI-007"
  | "UTI-008"
  | "UTI-009"
  | "UTI-010"
  | "UTI-011"
  | "UTI-012"
  | "UTI-013"
  | "UTI-014"
  | "UTI-015"
  | "UTI-016"
  | "UTI-017"
  | "UTI-018"
  | "UTI-019"
  | "UTI-020"
  | "UTI-021";

type ErrorCopy = {
  title: string;
  message: string;
  recovery: string;
};

export const ERROR_CATALOG: Record<ErrorCode, ErrorCopy> = {
  "UTI-001": {
    title: "File terlalu besar",
    message: "File melebihi batas ukuran. Coba file yang lebih kecil.",
    recovery: "Pilih file lain atau kompres dulu.",
  },
  "UTI-002": {
    title: "Format tidak didukung",
    message: "Format ini belum didukung. Gunakan PDF, JPG, PNG, atau WebP.",
    recovery: "Pilih file dengan format yang didukung.",
  },
  "UTI-003": {
    title: "PDF terkunci",
    message: "PDF ini terkunci. Buka kuncinya di aplikasi lain, lalu coba lagi.",
    recovery: "Buka kunci di aplikasi PDF, lalu pilih ulang file.",
  },
  "UTI-004": {
    title: "PDF tidak bisa dibaca",
    message: "PDF tidak bisa dibaca. Coba file lain.",
    recovery: "Pastikan file tidak rusak, lalu pilih ulang.",
  },
  "UTI-005": {
    title: "PDF tanpa halaman",
    message: "PDF ini tidak punya halaman yang bisa dibaca.",
    recovery: "Coba file PDF lain.",
  },
  "UTI-006": {
    title: "Terlalu banyak halaman",
    message: "PDF ini terlalu panjang untuk diproses sekaligus. Pisah PDF dulu.",
    recovery: "Gunakan Pisah PDF, lalu proses bagian yang lebih kecil.",
  },
  "UTI-007": {
    title: "Gambar tidak bisa dibaca",
    message: "Gambar ini tidak bisa dibaca. Coba format JPG, PNG, atau WebP.",
    recovery: "Simpan ulang gambar, lalu pilih file lain.",
  },
  "UTI-008": {
    title: "Gambar terlalu besar",
    message: "Gambar ini terlalu besar. Kompres dulu atau pilih file lain.",
    recovery: "Gunakan Kompres gambar, lalu pilih hasilnya.",
  },
  "UTI-009": {
    title: "Target belum tercapai",
    message: "Target belum tercapai. Ini hasil terkecil yang bisa dibuat.",
    recovery: "Coba mode Kecil atau turunkan dimensi gambar.",
  },
  "UTI-010": {
    title: "Memori habis",
    message: "Browser kehabisan memori. Tutup tab lain atau pakai file lebih kecil.",
    recovery: "Tutup tab lain, lalu muat ulang halaman.",
  },
  "UTI-011": {
    title: "Diproses dihentikan",
    message: "Diproses dihentikan. File asli tidak diubah.",
    recovery: "Mulai lagi saat sudah siap.",
  },
  "UTI-012": {
    title: "Browser belum mendukung",
    message: "Browser ini belum mendukung fitur ini. Pakai Chrome atau Edge terbaru.",
    recovery: "Perbarui browser, lalu coba lagi.",
  },
  "UTI-013": {
    title: "Teks tidak terbaca",
    message: "Teks tidak bisa dibaca dari halaman ini. Coba halaman lain.",
    recovery: "Gunakan scan yang lebih tajam.",
  },
  "UTI-014": {
    title: "File bukan DOCX",
    message: "File ini bukan DOCX. Simpan sebagai DOCX lalu coba lagi.",
    recovery: "Simpan ulang file dari aplikasi pengolah kata.",
  },
  "UTI-015": {
    title: "Cetak diblokir",
    message: "Dialog cetak diblokir browser. Izinkan pop-up atau cetak manual.",
    recovery: "Izinkan pop-up untuk halaman ini, lalu coba lagi.",
  },
  "UTI-016": {
    title: "Terjadi kesalahan",
    message: "Terjadi kesalahan. Coba lagi atau muat ulang halaman.",
    recovery: "Muat ulang halaman, lalu ulangi proses.",
  },
  "UTI-017": {
    title: "Bukan file PPTX",
    message: "File ini bukan presentasi PowerPoint (.pptx). Simpan sebagai PPTX lalu coba lagi.",
    recovery: "Ekspor ulang presentasi dari PowerPoint, Keynote, atau Google Slides.",
  },
  "UTI-018": {
    title: "Bukan file XLSX",
    message: "File ini bukan spreadsheet Excel (.xlsx). Simpan sebagai XLSX lalu coba lagi.",
    recovery: "Ekspor ulang spreadsheet dari Excel, Numbers, atau Google Sheets.",
  },
  "UTI-019": {
    title: "Dokumen kosong",
    message: "Dokumen ini tidak berisi teks yang bisa diproses.",
    recovery: "Periksa isi dokumen, lalu pilih file lain.",
  },
  "UTI-020": {
    title: "Halaman tidak valid",
    message: "Rentang halaman di luar jangkauan dokumen.",
    recovery: "Pilih nomor halaman yang tersedia, lalu coba lagi.",
  },
  "UTI-021": {
    title: "QR tidak ditemukan",
    message: "Tidak ada QR code yang bisa dibaca di gambar ini.",
    recovery: "Coba gambar yang lebih jelas, lebih terang, atau lebih dekat ke kode QR.",
  },
};

export const ERROR_CATALOG_EN: Record<ErrorCode, ErrorCopy> = {
  "UTI-001": {
    title: "File too large",
    message: "This file exceeds the size limit. Try a smaller file.",
    recovery: "Choose another file or compress it first.",
  },
  "UTI-002": {
    title: "Unsupported format",
    message: "This format is not supported. Use PDF, JPG, PNG, or WebP.",
    recovery: "Select a file in a supported format.",
  },
  "UTI-003": {
    title: "Locked PDF",
    message: "This PDF is password protected. Unlock it in another app and try again.",
    recovery: "Remove the password in a PDF viewer, then pick the file again.",
  },
  "UTI-004": {
    title: "Unreadable PDF",
    message: "This PDF could not be read. Try another file.",
    recovery: "Make sure the file is not corrupted, then try again.",
  },
  "UTI-005": {
    title: "Empty PDF",
    message: "This PDF has no readable pages.",
    recovery: "Try another PDF file.",
  },
  "UTI-006": {
    title: "Too many pages",
    message: "This PDF is too long to process in one pass. Split it first.",
    recovery: "Use Split PDF to process smaller sections.",
  },
  "UTI-007": {
    title: "Unreadable image",
    message: "This image could not be decoded. Try JPG, PNG, or WebP.",
    recovery: "Re-save the image or pick another file.",
  },
  "UTI-008": {
    title: "Image too large",
    message: "This image exceeds the size limit. Compress it first or pick another.",
    recovery: "Use Compress Image, then try the output.",
  },
  "UTI-009": {
    title: "Target not reached",
    message: "Target size was not reached. This is the smallest output we could build.",
    recovery: "Try Small mode or lower the image dimensions.",
  },
  "UTI-010": {
    title: "Out of memory",
    message: "Your browser ran out of memory. Close other tabs or use a smaller file.",
    recovery: "Close extra tabs and reload this page.",
  },
  "UTI-011": {
    title: "Processing stopped",
    message: "Processing was cancelled. Your original file was not changed.",
    recovery: "Start again whenever you are ready.",
  },
  "UTI-012": {
    title: "Browser unsupported",
    message: "This browser does not support this feature yet. Try the latest Chrome or Edge.",
    recovery: "Update your browser and try again.",
  },
  "UTI-013": {
    title: "Text unreadable",
    message: "Text could not be read from this page. Try another page.",
    recovery: "Use a sharper scan.",
  },
  "UTI-014": {
    title: "Not a DOCX file",
    message: "This file is not a DOCX document. Save as DOCX and try again.",
    recovery: "Re-export the file from your word processor.",
  },
  "UTI-015": {
    title: "Print blocked",
    message: "Print dialog was blocked by the browser. Allow pop-ups or print manually.",
    recovery: "Allow pop-ups for this site and try again.",
  },
  "UTI-016": {
    title: "Something went wrong",
    message: "An error occurred. Try again or reload the page.",
    recovery: "Reload the page and repeat the action.",
  },
  "UTI-017": {
    title: "Not a PPTX file",
    message: "This file is not a PowerPoint presentation (.pptx). Save as PPTX and try again.",
    recovery: "Re-export the presentation from PowerPoint, Keynote, or Google Slides.",
  },
  "UTI-018": {
    title: "Not an XLSX file",
    message: "This file is not an Excel spreadsheet (.xlsx). Save as XLSX and try again.",
    recovery: "Re-export the spreadsheet from Excel, Numbers, or Google Sheets.",
  },
  "UTI-019": {
    title: "Empty document",
    message: "This document has no text that can be processed.",
    recovery: "Check the document contents, then choose another file.",
  },
  "UTI-020": {
    title: "Invalid page",
    message: "The page range is outside the document.",
    recovery: "Pick a page number that exists, then try again.",
  },
  "UTI-021": {
    title: "No QR code found",
    message: "No readable QR code was found in this image.",
    recovery: "Try a sharper, brighter, or closer photo of the QR code.",
  },
};

export function getErrorCopy(
  code: ErrorCode,
  locale: Locale = getActiveLocale(),
): ErrorCopy {
  return locale === "en" ? ERROR_CATALOG_EN[code] : ERROR_CATALOG[code];
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly title: string;
  readonly recovery: string;

  constructor(code: ErrorCode, message?: string) {
    const copy = getErrorCopy(code);
    super(message ?? copy.message);
    this.name = "AppError";
    this.code = code;
    this.title = copy.title;
    this.recovery = copy.recovery;
  }
}

type NamedError = {
  name?: string;
  message?: string;
};

export function mapError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (error instanceof DOMException && error.name === "AbortError") {
    return new AppError("UTI-011");
  }

  const named = error as NamedError | null;
  const name = named?.name ?? "";
  const message = (named?.message ?? "").toLowerCase();

  if (name === "PasswordException" || message.includes("encrypted")) {
    return new AppError("UTI-003");
  }

  if (name === "InvalidPDFException") {
    return new AppError("UTI-004");
  }

  if (name === "AbortError") {
    return new AppError("UTI-011");
  }

  if (
    name === "RangeError" ||
    message.includes("out of memory") ||
    message.includes("allocation failed") ||
    message.includes("array buffer allocation")
  ) {
    return new AppError("UTI-010");
  }

  return new AppError("UTI-016");
}

export function isCancelled(error: AppError): boolean {
  return error.code === "UTI-011";
}
