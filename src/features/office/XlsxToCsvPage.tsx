import { useRef, useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips, SelectInput } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import type { CsvDelimiter } from "../../lib/doc/csv";
import { parseXlsx, xlsxToCsv } from "../../lib/doc/xlsx";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { XLSX_ACCEPT, type SourceFile } from "../../lib/validation/files";

const DELIMITER_OPTIONS = [
  { value: ",", label: "Koma ( , )" },
  { value: ";", label: "Titik koma ( ; )" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipa ( | )" },
];

export function XlsxToCsvPage() {
  const { t } = useLocale();

  const [sheets, setSheets] = useState<{ name: string; rows: number }[]>([]);
  const [sheetChoice, setSheetChoice] = useState<string>("all");
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(",");
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const requestRef = useRef(0);

  function handleFileChange(file: SourceFile | null) {
    requestRef.current += 1;
    const requestId = requestRef.current;
    setSheets([]);
    setReadError(null);
    setSheetChoice("all");

    if (!file) {
      setReading(false);
      return;
    }

    setReading(true);
    void parseXlsx(file.file)
      .then((workbook) => {
        if (requestRef.current !== requestId) return;
        setSheets(
          workbook.sheets.map((sheet) => ({
            name: sheet.name,
            rows: sheet.rows.length,
          })),
        );
        setReading(false);
      })
      .catch((cause: unknown) => {
        if (requestRef.current !== requestId) return;
        setReadError(
          cause instanceof Error
            ? cause.message
            : t(
                "Workbook tidak bisa dibaca.",
                "The workbook could not be read.",
              ),
        );
        setReading(false);
      });
  }

  const selectedSheet =
    sheetChoice === "all" ? null : (sheets[Number(sheetChoice)] ?? null);

  const sheetSummary = reading
    ? t("Membaca sheet...", "Reading sheets...")
    : selectedSheet
      ? `${selectedSheet.name} (${formatCount(selectedSheet.rows)} ${t("baris", "rows")})`
      : sheets.length > 0
        ? t(`${sheets.length} sheet`, `${sheets.length} sheets`)
        : t("Belum ada", "None");

  return (
    <DocumentTool
      toolId="xlsx-to-csv"
      docKind="xlsx"
      accept={XLSX_ACCEPT}
      actionLabel={t("Excel ke CSV", "Excel to CSV")}
      processingLabel={t("Menulis CSV", "Writing CSV")}
      dropTitle={t("Tarik workbook Excel ke sini", "Drop an Excel workbook here")}
      dropTitleSelected={t("Ganti workbook Excel", "Replace the Excel workbook")}
      dropHint={t(
        "Satu file .xlsx, maksimal 50 MB. Pilih sheet yang mau diambil lalu unduh CSV.",
        "One .xlsx file, up to 50 MB. Pick the sheet to export and download CSV.",
      )}
      dropHintSelected={t(
        "Workbook .xlsx siap diubah menjadi CSV.",
        "The .xlsx workbook is ready to convert to CSV.",
      )}
      buttonLabel={t("Pilih Excel", "Select Excel")}
      buttonLabelSelected={t("Ganti Excel", "Replace Excel")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / XLSX`, `${formatCount(file.size)} / XLSX`)
      }
      sideNote={t(
        "Jika semua sheet dipilih dan ada lebih dari satu sheet berisi data, hasilnya berupa ZIP berisi file CSV terpisah.",
        "When all sheets are selected and more than one contains data, the result is a ZIP with separate CSV files.",
      )}
      fileNote={t(
        "Rumus diganti nilai terakhir yang tersimpan. File .xls lama simpan ulang sebagai .xlsx dulu.",
        "Formulas are replaced by their last saved values. Re-save legacy .xls files as .xlsx first.",
      )}
      onFileChange={handleFileChange}
      canRun={() => !reading && !readError && sheets.length > 0}
      runDisabledReason={
        reading
          ? t("Tunggu sampai daftar sheet selesai dibaca.", "Wait until the sheet list is loaded.")
          : readError ?? t("File belum bisa dibaca.", "The file could not be read.")
      }
      renderOptions={(_file, disabled) => (
        <>
          <Fieldset
            legend={t("Sheet", "Sheet")}
            hint={t(
              "Pilih satu sheet, atau semua sheet sekaligus.",
              "Pick one sheet, or every sheet at once.",
            )}
          >
            <SelectInput
              value={sheetChoice}
              onChange={(event) => setSheetChoice(event.target.value)}
              disabled={disabled || reading || sheets.length === 0}
              aria-label={t("Pilih sheet", "Choose sheet")}
            >
              <option value="all">{t("Semua sheet", "All sheets")}</option>
              {sheets.map((sheet, index) => (
                <option key={`${sheet.name}-${index}`} value={String(index)}>
                  {sheet.name} ({formatCount(sheet.rows)} {t("baris", "rows")})
                </option>
              ))}
            </SelectInput>
          </Fieldset>
          <Fieldset legend={t("Pemisah kolom", "Column delimiter")}>
            <RadioChips
              name="xlsx-to-csv-delimiter"
              label={t("Pemisah kolom", "Column delimiter")}
              value={delimiter}
              options={DELIMITER_OPTIONS}
              onChange={(value) => setDelimiter(value as CsvDelimiter)}
              disabled={disabled}
            />
          </Fieldset>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        { label: t("Sheet", "Sheets"), value: sheetSummary },
        {
          label: t("Pemisah", "Delimiter"),
          value: delimiter === "\t" ? "Tab" : delimiter,
        },
      ]}
      onRun={async (file, report, signal) => {
        const result = await xlsxToCsv(
          file.file,
          {
            sheetIndex: sheetChoice === "all" ? "all" : Number(sheetChoice),
            delimiter,
            signal,
          },
          report,
        );
        const parts = [
          t(
            `${formatCount(result.sheets)} sheet`,
            `${formatCount(result.sheets)} sheets`,
          ),
          t(`${formatCount(result.rows)} baris`, `${formatCount(result.rows)} rows`),
          t(
            `${formatCount(result.columns)} kolom`,
            `${formatCount(result.columns)} columns`,
          ),
        ];
        if (result.skippedSheets > 0) {
          parts.push(
            t(
              `${formatCount(result.skippedSheets)} sheet lain tidak disertakan`,
              `${formatCount(result.skippedSheets)} other sheets left out`,
            ),
          );
        }
        return {
          result: {
            name: withExtension(baseName(file.name), result.extension),
            blob: result.blob,
            beforeBytes: file.size,
            afterBytes: result.blob.size,
            note: `${parts.join(", ")}.`,
          },
        };
      }}
    />
  );
}
