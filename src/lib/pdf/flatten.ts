import { PDFDocument } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";

export type FlattenMode = "forms" | "full";

export type FlattenResult = {
  blob: Blob;
  pages: number;
  fields: number;
  annotations: number;
  removedTransparency: number;
};

async function loadDocument(file: File): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });
  } catch (error) {
    throw mapError(error);
  }
}

function stampDocument(document: PDFDocument): void {
  document.setProducer("Utilo");
  document.setCreator("Utilo");
  document.setAuthor("");
  document.setSubject("");
  document.setKeywords([]);
}

/**
 * Meratakan PDF.
 *
 * Mode "forms" mengubah isian formulir (AcroForm) menjadi bagian dari isi
 * halaman, sehingga nilai yang sudah diisi tidak bisa diubah lagi dan
 * tampil sama di semua penampil. Mode "full" melakukan hal yang sama sekaligus
 * menghapus anotasi non-formulir dan seluruh transparansi halaman.
 */
export async function flattenPdf(
  file: File,
  mode: FlattenMode,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<FlattenResult> {
  const document = await loadDocument(file);
  const pages = document.getPageCount();
  if (pages === 0) throw new AppError("UTI-005");

  try {
    ensureNotAborted(signal);
    onProgress({ value: 8, label: tPick("Membaca formulir...", "Reading form fields...") });

    let fields = 0;

    if (document.isEncrypted) {
      throw new AppError(
        "UTI-003",
        tPick(
          "PDF ini terkunci. Buka kuncinya di aplikasi lain, lalu coba lagi.",
          "This PDF is locked. Unlock it in another app and try again.",
        ),
      );
    }

    try {
      const form = document.getForm();
      if (form.getFields().length > 0) {
        ensureNotAborted(signal);
        onProgress({
          value: 30,
          label: tPick("Meratakan isian formulir...", "Flattening form fields..."),
        });
        fields = form.getFields().length;
        form.flatten({ updateFieldAppearances: true });
      }
    } catch (error) {
      // PDF tanpa AcroForm atau dengan AcroForm rusak tetap bisa diproses.
      if (error instanceof AppError) throw error;
      fields = 0;
    }

    ensureNotAborted(signal);
    onProgress({ value: 55, label: tPick("Membersihkan halaman...", "Cleaning pages...") });

    let annotations = 0;
    let removedTransparency = 0;

    if (mode === "full") {
      const { removePageTransparency, stripNonFormAnnotations } = await import(
        "./transparency"
      );
      annotations = stripNonFormAnnotations(document);
      removedTransparency = removePageTransparency(document);
    }

    ensureNotAborted(signal);
    stampDocument(document);
    onProgress({ value: 90, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages,
      fields,
      annotations,
      removedTransparency,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
