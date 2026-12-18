import { useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import { docxToPdf, type DocxPaper } from "../../lib/doc/docxToPdf";
import { baseName, withExtension } from "../../lib/format/names";
import { formatCount } from "../../lib/format/bytes";
import { DOCX_ACCEPT } from "../../lib/validation/files";

const PAPER_OPTIONS = [
  { value: "auto", label: "Otomatis" },
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

export function WordToPdfPage() {
  const { t } = useLocale();
  const [paper, setPaper] = useState<DocxPaper>("auto");
  const [pageNumbers, setPageNumbers] = useState(false);

  const paperLabel =
    paper === "auto"
      ? t("Otomatis", "Auto")
      : paper === "f4"
        ? "F4"
        : paper === "letter"
          ? "Letter"
          : "A4";

  return (
    <DocumentTool
      toolId="word-to-pdf"
      docKind="docx"
      accept={DOCX_ACCEPT}
      actionLabel={t("Word ke PDF", "Word to PDF")}
      processingLabel={t("Menyusun PDF", "Building PDF")}
      dropTitle={t("Tarik dokumen Word ke sini", "Drop a Word document here")}
      dropTitleSelected={t(
        "Ganti dokumen Word",
        "Replace the Word document",
      )}
      dropHint={t(
        "Satu file .docx, maksimal 50 MB. Isi dan tabel disusun ulang menjadi PDF.",
        "One .docx file, up to 50 MB. Content and tables are laid out as a PDF.",
      )}
      dropHintSelected={t(
        "File .docx siap diubah menjadi PDF.",
        "The .docx file is ready to convert to PDF.",
      )}
      buttonLabel={t("Pilih Word", "Select Word")}
      buttonLabelSelected={t("Ganti Word", "Replace Word")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / DOCX`, `${formatCount(file.size)} / DOCX`)
      }
      sideNote={t(
        "PDF disusun ulang memakai font standar. Ukuran dan spasi bisa berbeda tipis dari tampilan di Word.",
        "The PDF is laid out using standard fonts. Sizes and spacing can differ slightly from Word.",
      )}
      fileNote={t(
        "File .doc lama belum didukung. Simpan ulang sebagai .docx dulu.",
        "Legacy .doc files are not supported yet. Re-save as .docx first.",
      )}
      renderOptions={(_file, disabled) => (
        <>
          <Fieldset legend={t("Ukuran kertas", "Paper size")}>
            <RadioChips
              name="word-to-pdf-paper"
              label={t("Ukuran kertas", "Paper size")}
              value={paper}
              options={PAPER_OPTIONS.map((option) =>
                option.value === "auto"
                  ? { ...option, label: t("Otomatis", "Auto") }
                  : option,
              )}
              onChange={(value) => setPaper(value as DocxPaper)}
              disabled={disabled}
            />
          </Fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={pageNumbers}
              onChange={(event) => setPageNumbers(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("Tambahkan nomor halaman", "Add page numbers")}</span>
          </label>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        {
          label: t("Kertas", "Paper"),
          value: paperLabel,
        },
        {
          label: t("Nomor halaman", "Page numbers"),
          value: pageNumbers ? t("Ya", "Yes") : t("Tidak", "No"),
        },
      ]}
      onRun={async (file, report, signal) => {
        const output = await docxToPdf(
          file.file,
          { paper, pageNumbers, signal },
          report,
        );
        const parts = [
          t(`${formatCount(output.pages)} halaman`, `${formatCount(output.pages)} pages`),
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
        if (output.imagesSkipped > 0) {
          parts.push(
            t(
              `${formatCount(output.imagesSkipped)} gambar dilewati`,
              `${formatCount(output.imagesSkipped)} images skipped`,
            ),
          );
        }
        if (output.replacedCharacters > 0) {
          parts.push(
            t(
              `${formatCount(output.replacedCharacters)} karakter disederhanakan`,
              `${formatCount(output.replacedCharacters)} characters simplified`,
            ),
          );
        }
        return {
          result: {
            name: withExtension(baseName(file.name), "pdf"),
            blob: output.blob,
            beforeBytes: file.size,
            afterBytes: output.blob.size,
            note: `${parts.join(", ")}.`,
          },
        };
      }}
    />
  );
}
