import { DocumentTool } from "../../components/tools/DocumentTool";
import { useLocale } from "../../contexts/LocaleContext";
import { docxToTextFile } from "../../lib/doc/docx";
import { abortedError } from "../../lib/types";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { DOCX_ACCEPT } from "../../lib/validation/files";

export function WordToTextPage() {
  const { t } = useLocale();

  return (
    <DocumentTool
      toolId="word-to-text"
      docKind="docx"
      accept={DOCX_ACCEPT}
      actionLabel={t("Word ke Teks", "Word to Text")}
      processingLabel={t("Mengambil teks", "Extracting text")}
      dropTitle={t("Tarik dokumen Word ke sini", "Drop a Word document here")}
      dropTitleSelected={t(
        "Ganti dokumen Word",
        "Replace the Word document",
      )}
      dropHint={t(
        "Satu file .docx, maksimal 50 MB. Paragraf, daftar, dan tabel diambil sebagai teks polos.",
        "One .docx file, up to 50 MB. Paragraphs, lists, and tables are pulled as plain text.",
      )}
      dropHintSelected={t(
        "File .docx siap diambil teksnya.",
        "The .docx file is ready for text extraction.",
      )}
      buttonLabel={t("Pilih Word", "Select Word")}
      buttonLabelSelected={t("Ganti Word", "Replace Word")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / DOCX`, `${formatCount(file.size)} / DOCX`)
      }
      sideNote={t(
        "Format, warna, dan gambar tidak ikut. Hasilnya teks polos yang mudah disalin.",
        "Formatting, colours, and images are dropped. The result is plain text that is easy to copy.",
      )}
      fileNote={t(
        "Dokumen yang hanya berisi gambar atau hasil pindai tidak punya teks untuk diambil.",
        "Image-only or scanned documents have no text to extract.",
      )}
      onRun={async (file, report, signal) => {
        if (signal.aborted) throw abortedError();
        const output = await docxToTextFile(file.file, report);
        const parts = [
          t(
            `${formatCount(output.characters)} karakter`,
            `${formatCount(output.characters)} characters`,
          ),
          t(
            `${formatCount(output.paragraphs)} paragraf`,
            `${formatCount(output.paragraphs)} paragraphs`,
          ),
        ];
        if (output.tables > 0) {
          parts.push(
            t(`${formatCount(output.tables)} tabel`, `${formatCount(output.tables)} tables`),
          );
        }
        const textBlob = new Blob([output.text], {
          type: "text/plain;charset=utf-8",
        });
        return {
          result: {
            name: withExtension(baseName(file.name), "txt"),
            blob: textBlob,
            beforeBytes: file.size,
            afterBytes: textBlob.size,
            note: `${parts.join(", ")}.`,
          },
        };
      }}
    />
  );
}
