import { PDFDocument } from "@cantoo/pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";

/**
 * Memberi proteksi password pada PDF dengan enkripsi AES-256.
 *
 * pdf-lib bawaan tidak bisa mengenkripsi, sehingga di sini dipakai
 * @cantoo/pdf-lib yang menyediakan `PDFDocument.encrypt`. PDF yang sudah
 * terkunci tidak diproses ulang karena `load` akan melempar error.
 */
export async function protectPdf(
  file: File,
  userPassword: string,
  ownerPassword: string,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<Blob> {
  try {
    if (userPassword.length === 0) {
      throw new AppError(
        "UTI-016",
        tPick("Isi password buka terlebih dahulu.", "Enter the open password first."),
      );
    }

    onProgress({ value: 10, label: tPick("Membuka PDF...", "Opening PDF...") });
    ensureNotAborted(signal);

    const bytes = await file.arrayBuffer();
    ensureNotAborted(signal);

    onProgress({ value: 40, label: tPick("Menerapkan proteksi...", "Applying protection...") });

    const doc = await PDFDocument.load(bytes, { updateMetadata: false });
    ensureNotAborted(signal);

    onProgress({ value: 70, label: tPick("Mengenkripsi PDF...", "Encrypting PDF...") });

    doc.encrypt({
      userPassword,
      ownerPassword: ownerPassword || userPassword,
      algorithm: "AES-256",
    });

    // useObjectStreams dinonaktifkan supaya struktur terenkripsi tetap
    // kompatibel dengan penampil PDF lama.
    const savedBytes = await doc.save({ useObjectStreams: false });

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(savedBytes.byteLength);
    copy.set(savedBytes);
    return new Blob([copy], { type: "application/pdf" });
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
