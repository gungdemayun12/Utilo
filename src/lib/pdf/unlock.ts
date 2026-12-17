import { PDFDocument } from "@cantoo/pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";

/**
 * Menghapus proteksi password dari PDF.
 *
 * Memakai @cantoo/pdf-lib karena pdf-lib bawaan tidak bisa membuka PDF
 * terenkripsi. `PDFDocument.load` dengan password yang benar akan mendekripsi
 * isi, lalu `save` menghasilkan PDF baru tanpa enkripsi.
 */
export async function unlockPdf(
  file: File,
  password: string,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<Blob> {
  try {
    onProgress({ value: 10, label: tPick("Membuka PDF...", "Opening PDF...") });
    ensureNotAborted(signal);

    const bytes = await file.arrayBuffer();
    ensureNotAborted(signal);

    onProgress({ value: 40, label: tPick("Memverifikasi password...", "Verifying password...") });

    let doc: PDFDocument;
    try {
      doc = await PDFDocument.load(bytes, {
        updateMetadata: false,
        password,
      });
    } catch {
      throw new AppError(
        "UTI-003",
        tPick(
          "Password salah atau PDF tidak terkunci. Pastikan password benar.",
          "Incorrect password or PDF is not locked. Check the password and try again.",
        ),
      );
    }

    ensureNotAborted(signal);
    onProgress({ value: 75, label: tPick("Menghapus proteksi...", "Removing protection...") });

    // Save tanpa memanggil encrypt() menghasilkan PDF tanpa proteksi.
    const savedBytes = await doc.save({ useObjectStreams: true });

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(savedBytes.byteLength);
    copy.set(savedBytes);
    return new Blob([copy], { type: "application/pdf" });
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
