import { Presentation } from "lucide-react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { useLocale } from "../../contexts/LocaleContext";
import { pptxToPdf } from "../../lib/doc/pptx";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { PPTX_ACCEPT } from "../../lib/validation/files";

export function PptxToPdfPage() {
  const { t } = useLocale();

  return (
    <DocumentTool
      toolId="pptx-to-pdf"
      docKind="pptx"
      accept={PPTX_ACCEPT}
      actionLabel={t("PPT ke PDF", "PPT to PDF")}
      processingLabel={t("Menyusun slide", "Laying out slides")}
      dropTitle={t("Tarik presentasi PowerPoint ke sini", "Drop a PowerPoint presentation here")}
      dropTitleSelected={t("Ganti presentasi", "Replace the presentation")}
      dropHint={t(
        "Satu file .pptx, maksimal 50 MB. Tiap slide menjadi satu halaman PDF.",
        "One .pptx file, up to 50 MB. Each slide becomes one PDF page.",
      )}
      dropHintSelected={t(
        "Presentasi .pptx siap diubah menjadi PDF.",
        "The .pptx presentation is ready to convert to PDF.",
      )}
      buttonLabel={t("Pilih PPTX", "Select PPTX")}
      buttonLabelSelected={t("Ganti PPTX", "Replace PPTX")}
      warningNote={
        <span className="flex items-start gap-2">
          <Presentation className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t(
            "Yang dipindahkan adalah judul, poin teks, dan isi tabel. Gambar, grafik, dan animasi tidak digambar ke PDF.",
            "Titles, text bullets, and table content are carried over. Images, charts, and animations are not drawn into the PDF.",
          )}
        </span>
      }
      countLabel={(file) =>
        t(`${formatCount(file.size)} / PPTX`, `${formatCount(file.size)} / PPTX`)
      }
      sideNote={t(
        "Ukuran halaman mengikuti rasio slide di presentasi, misalnya 16:9 atau 4:3.",
        "Page size follows the slide ratio in the presentation, such as 16:9 or 4:3.",
      )}
      fileNote={t(
        "Presentasi .ppt lama belum didukung. Simpan ulang sebagai .pptx dulu.",
        "Legacy .ppt presentations are not supported yet. Re-save as .pptx first.",
      )}
      onRun={async (file, report, signal) => {
        const output = await pptxToPdf(file.file, report, signal);
        const parts = [
          t(`${formatCount(output.slides)} slide`, `${formatCount(output.slides)} slides`),
          t(
            `${formatCount(output.slides)} halaman`,
            `${formatCount(output.slides)} pages`,
          ),
        ];
        if (output.shapes > 0) {
          parts.push(
            t(`${formatCount(output.shapes)} objek`, `${formatCount(output.shapes)} shapes`),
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
