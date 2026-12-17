import { PDFDocument } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";

export type PdfMetadata = {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
  pageCount: number;
  fileSize: number;
};

export const METADATA_FIELDS = [
  "title",
  "author",
  "subject",
  "keywords",
  "creator",
  "producer",
] as const;

export type EditableMetadataField = (typeof METADATA_FIELDS)[number];

export type MetadataEdit = Partial<Record<EditableMetadataField, string>>;

function formatDate(value: Date | undefined): string {
  if (!value) return "";
  if (Number.isNaN(value.getTime())) return "";
  if (value.getTime() === 0) return "";
  return value.toISOString().slice(0, 16).replace("T", " ");
}

/** Membaca metadata sebuah PDF tanpa mengubah isi dokumen. */
export async function readPdfMetadata(file: File): Promise<PdfMetadata> {
  try {
    const document = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });

    if (document.getPageCount() === 0) throw new AppError("UTI-005");

    return {
      title: document.getTitle() ?? "",
      author: document.getAuthor() ?? "",
      subject: document.getSubject() ?? "",
      keywords: document.getKeywords() ?? "",
      creator: document.getCreator() ?? "",
      producer: document.getProducer() ?? "",
      creationDate: formatDate(document.getCreationDate()),
      modificationDate: formatDate(document.getModificationDate()),
      pageCount: document.getPageCount(),
      fileSize: file.size,
    };
  } catch (error) {
    throw mapError(error);
  }
}

export type MetadataUpdateResult = {
  blob: Blob;
  changed: EditableMetadataField[];
  stripped: boolean;
};

/**
 * Memperbarui atau menghapus metadata PDF.
 *
 * `edit` menimpa field yang diberikan dan membiarkan field lain apa adanya.
 * `strip` menghapus seluruh metadata informasi (Judul, Penulis, Subjek,
 * Kata kunci, Pembuat, Produsen, tanggal) tanpa menyentuh halaman.
 */
export async function updatePdfMetadata(
  file: File,
  options: { edit?: MetadataEdit; strip?: boolean },
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<MetadataUpdateResult> {
  try {
    const document = await PDFDocument.load(await file.arrayBuffer(), {
      updateMetadata: false,
    });

    if (document.getPageCount() === 0) throw new AppError("UTI-005");
    if (document.isEncrypted) throw new AppError("UTI-003");

    ensureNotAborted(signal);
    onProgress({ value: 25, label: tPick("Membaca metadata...", "Reading metadata...") });

    const changed: EditableMetadataField[] = [];

    if (options.strip) {
      document.setTitle("");
      document.setAuthor("");
      document.setSubject("");
      document.setKeywords([]);
      document.setCreator("");
      document.setProducer("");
      document.setCreationDate(new Date(0));
      document.setModificationDate(new Date(0));
      changed.push(...METADATA_FIELDS);
    } else {
      const edit = options.edit ?? {};

      for (const field of METADATA_FIELDS) {
        const value = edit[field];
        if (value === undefined) continue;
        const clean = value.trim().slice(0, 500);

        if (field === "title") document.setTitle(clean);
        if (field === "author") document.setAuthor(clean);
        if (field === "subject") document.setSubject(clean);
        if (field === "creator") document.setCreator(clean);
        if (field === "producer") document.setProducer(clean);
        if (field === "keywords") {
          document.setKeywords(
            clean
              ? clean
                  .split(/[,;\n]/)
                  .map((item) => item.trim())
                  .filter(Boolean)
              : [],
          );
        }

        changed.push(field);
      }

      if (changed.length > 0) {
        document.setModificationDate(new Date());
      }
    }

    ensureNotAborted(signal);
    onProgress({ value: 70, label: tPick("Menulis PDF...", "Writing PDF...") });

    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      changed,
      stripped: Boolean(options.strip),
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
