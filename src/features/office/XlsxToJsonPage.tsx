import { useRef, useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips, SelectInput } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import { parseXlsx } from "../../lib/doc/xlsx";
import {
  xlsxToJson,
  type XlsxJsonShape,
} from "../../lib/doc/xlsxToJson";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { XLSX_ACCEPT, type SourceFile } from "../../lib/validation/files";

const PREVIEW_LIMIT = 6_000;

const SHAPE_OPTIONS = [
  { value: "objects", label: "Array of objects" },
  { value: "arrays", label: "Array of arrays" },
];

export function XlsxToJsonPage() {
  const { t } = useLocale();

  const [sheets, setSheets] = useState<{ name: string; rows: number }[]>([]);
  const [sheetChoice, setSheetChoice] = useState<string>("all");
  const [shape, setShape] = useState<XlsxJsonShape>("objects");
  const [header, setHeader] = useState(true);
  const [pretty, setPretty] = useState(true);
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
      toolId="xlsx-to-json"
      docKind="xlsx"
      accept={XLSX_ACCEPT}
      actionLabel={t("Excel ke JSON", "Excel to JSON")}
      processingLabel={t("Menulis JSON", "Writing JSON")}
      dropTitle={t("Tarik workbook Excel ke sini", "Drop an Excel workbook here")}
      dropTitleSelected={t("Ganti workbook Excel", "Replace the Excel workbook")}
      dropHint={t(
        "Satu file .xlsx, maksimal 50 MB. Pilih sheet, bentuk JSON, dan baris judul.",
        "One .xlsx file, up to 50 MB. Pick a sheet, JSON shape, and header row.",
      )}
      dropHintSelected={t(
        "Workbook .xlsx siap diubah menjadi JSON.",
        "The .xlsx workbook is ready to convert to JSON.",
      )}
      buttonLabel={t("Pilih Excel", "Select Excel")}
      buttonLabelSelected={t("Ganti Excel", "Replace Excel")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / XLSX`, `${formatCount(file.size)} / XLSX`)
      }
      sideNote={t(
        "Jika semua sheet dipilih dan ada lebih dari satu sheet berisi data, hasilnya objek JSON dengan nama sheet sebagai kunci.",
        "When all sheets are selected and more than one has data, the result is a JSON object keyed by sheet name.",
      )}
      fileNote={t(
        "Rumus diganti nilai terakhir yang tersimpan. Angka sederhana ditulis sebagai angka, tanggal tetap teks.",
        "Formulas are replaced by their last saved values. Simple numbers become numbers; dates stay text.",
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
          <Fieldset legend={t("Sheet", "Sheet")}>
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

          <Fieldset legend={t("Bentuk JSON", "JSON shape")}>
            <RadioChips
              name="xlsx-to-json-shape"
              label={t("Bentuk JSON", "JSON shape")}
              value={shape}
              options={SHAPE_OPTIONS}
              onChange={(value) => setShape(value as XlsxJsonShape)}
              disabled={disabled}
            />
          </Fieldset>

          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={header}
              onChange={(event) => setHeader(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("Baris pertama adalah judul kolom", "First row is the column header")}</span>
          </label>

          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={pretty}
              onChange={(event) => setPretty(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("Format rapi dengan indentasi", "Pretty-print with indentation")}</span>
          </label>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        { label: t("Sheet", "Sheets"), value: sheetSummary },
        {
          label: t("Bentuk", "Shape"),
          value: shape === "arrays" ? "Array of arrays" : "Array of objects",
        },
        {
          label: t("Baris judul", "Header row"),
          value: header ? t("Ya", "Yes") : t("Tidak", "No"),
        },
      ]}
      onRun={async (file, report, signal) => {
        const output = await xlsxToJson(
          file.file,
          {
            sheetIndex: sheetChoice === "all" ? "all" : Number(sheetChoice),
            header,
            shape,
            pretty,
            signal,
          },
          report,
        );
        const blob = new Blob([output.text], {
          type: "application/json;charset=utf-8",
        });
        const parts = [
          t(
            `${formatCount(output.sheets)} sheet`,
            `${formatCount(output.sheets)} sheets`,
          ),
          t(`${formatCount(output.rows)} baris`, `${formatCount(output.rows)} rows`),
          t(
            `${formatCount(output.columns)} kolom`,
            `${formatCount(output.columns)} columns`,
          ),
          output.topLevel === "object"
            ? t("objek per sheet", "object per sheet")
            : t("array data", "array of rows"),
        ];
        const previewText =
          output.text.length > PREVIEW_LIMIT
            ? `${output.text.slice(0, PREVIEW_LIMIT)}\n...`
            : output.text;
        return {
          result: {
            name: withExtension(baseName(file.name), "json"),
            blob,
            beforeBytes: file.size,
            afterBytes: blob.size,
            note: `${parts.join(", ")}.`,
          },
          preview: {
            label: t("Pratinjau JSON", "JSON preview"),
            text: previewText,
          },
        };
      }}
    />
  );
}
