import { useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import { AppError } from "../../lib/errors/AppError";
import {
  detectDelimiter,
  padRows,
  parseCsv,
  type CsvDelimiter,
} from "../../lib/doc/csv";
import { csvRowsToXlsx } from "../../lib/doc/xlsxWrite";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { CSV_ACCEPT } from "../../lib/validation/files";

const DELIMITER_OPTIONS = [
  { value: "auto", label: "Otomatis" },
  { value: ",", label: "Koma ( , )" },
  { value: ";", label: "Titik koma ( ; )" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipa ( | )" },
];

const DELIMITER_NAMES: Record<CsvDelimiter, string> = {
  ",": "Koma ( , )",
  ";": "Titik koma ( ; )",
  "\t": "Tab",
  "|": "Pipa ( | )",
};

export function CsvToXlsxPage() {
  const { t } = useLocale();
  const [delimiterChoice, setDelimiterChoice] = useState<string>("auto");
  const [header, setHeader] = useState(true);

  const delimiterLabel =
    delimiterChoice === "auto"
      ? t("Otomatis", "Auto")
      : DELIMITER_NAMES[delimiterChoice as CsvDelimiter];

  return (
    <DocumentTool
      toolId="csv-to-xlsx"
      docKind="csv"
      accept={CSV_ACCEPT}
      actionLabel={t("CSV ke Excel", "CSV to Excel")}
      processingLabel={t("Menyusun Excel", "Building Excel")}
      dropTitle={t("Tarik file CSV atau TXT ke sini", "Drop a CSV or TXT file here")}
      dropTitleSelected={t("Ganti file CSV", "Replace the CSV file")}
      dropHint={t(
        "Satu file CSV atau TXT berisi tabel, maksimal 25 MB.",
        "One CSV or delimited TXT file, up to 25 MB.",
      )}
      dropHintSelected={t(
        "File tabel siap diubah menjadi Excel.",
        "The table file is ready to convert to Excel.",
      )}
      buttonLabel={t("Pilih CSV", "Select CSV")}
      buttonLabelSelected={t("Ganti CSV", "Replace CSV")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / CSV`, `${formatCount(file.size)} / CSV`)
      }
      sideNote={t(
        "Angka disimpan sebagai angka dan baris judul dibuat tebal. Nama sheet mengikuti nama file, maksimal 31 karakter.",
        "Numbers stay numeric and the header row becomes bold. The sheet name follows the file name, up to 31 characters.",
      )}
      fileNote={t(
        "Data dipisah koma, titik koma, tab, atau pipa. Kutip ganda di sekitar sel didukung.",
        "Data separated by commas, semicolons, tabs, or pipes. Double quotes around cells are supported.",
      )}
      renderOptions={(_file, disabled) => (
        <>
          <Fieldset legend={t("Pemisah kolom", "Column delimiter")}>
            <RadioChips
              name="csv-to-xlsx-delimiter"
              label={t("Pemisah kolom", "Column delimiter")}
              value={delimiterChoice}
              options={DELIMITER_OPTIONS.map((option) =>
                option.value === "auto"
                  ? { ...option, label: t("Otomatis", "Auto") }
                  : option,
              )}
              onChange={setDelimiterChoice}
              disabled={disabled}
            />
          </Fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={header}
              onChange={(event) => setHeader(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("Baris pertama adalah judul", "First row is a header")}</span>
          </label>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        { label: t("Pemisah", "Delimiter"), value: delimiterLabel },
        {
          label: t("Baris judul", "Header row"),
          value: header ? t("Ya", "Yes") : t("Tidak", "No"),
        },
      ]}
      onRun={async (file, report, signal) => {
        const text = await file.file.text();
        const delimiter =
          delimiterChoice === "auto"
            ? detectDelimiter(text)
            : (delimiterChoice as CsvDelimiter);
        const parsed = parseCsv(text, delimiter);
        const meaningful = parsed.filter((row) =>
          row.some((cell) => cell.trim() !== ""),
        );
        if (meaningful.length === 0) {
          throw new AppError(
            "UTI-019",
            t(
              "File ini tidak berisi baris data yang bisa diubah.",
              "This file has no data rows that can be converted.",
            ),
          );
        }
        const columns = meaningful.reduce(
          (max, row) => Math.max(max, row.length),
          0,
        );
        const rows = padRows(meaningful, columns);
        const output = await csvRowsToXlsx(
          baseName(file.name),
          rows,
          { header, signal },
          report,
        );
        return {
          result: {
            name: withExtension(baseName(file.name), "xlsx"),
            blob: output.blob,
            beforeBytes: file.size,
            afterBytes: output.blob.size,
            note: t(
              `${formatCount(output.rows)} baris, ${formatCount(output.columns)} kolom, pemisah ${delimiter === "\t" ? "tab" : `"${delimiter}"`}.`,
              `${formatCount(output.rows)} rows, ${formatCount(output.columns)} columns, delimiter ${delimiter === "\t" ? "tab" : `"${delimiter}"`}.`,
            ),
          },
        };
      }}
    />
  );
}
