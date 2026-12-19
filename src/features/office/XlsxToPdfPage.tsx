import { useRef, useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips, SelectInput } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import {
  xlsxToPdf,
  type XlsxPdfOrientation,
  type XlsxPdfPaper,
  type XlsxPdfScale,
} from "../../lib/doc/xlsxToPdf";
import { parseXlsx } from "../../lib/doc/xlsx";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { XLSX_ACCEPT, type SourceFile } from "../../lib/validation/files";

const PAPER_OPTIONS = [
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

const ORIENTATION_OPTIONS = [
  { value: "auto", label: "Otomatis" },
  { value: "portrait", label: "Potret" },
  { value: "landscape", label: "Lanskap" },
];

const SCALE_OPTIONS = [
  { value: "fit", label: "Muat halaman" },
  { value: "readable", label: "Utamakan terbaca" },
];

export function XlsxToPdfPage() {
  const { t } = useLocale();

  const [sheets, setSheets] = useState<{ name: string; rows: number }[]>([]);
  const [sheetChoice, setSheetChoice] = useState<string>("all");
  const [paper, setPaper] = useState<XlsxPdfPaper>("a4");
  const [orientation, setOrientation] =
    useState<XlsxPdfOrientation>("auto");
  const [scale, setScale] = useState<XlsxPdfScale>("fit");
  const [pageNumbers, setPageNumbers] = useState(true);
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

  const paperLabel =
    paper === "f4" ? "F4" : paper === "letter" ? "Letter" : "A4";
  const orientationLabel =
    orientation === "portrait"
      ? t("Potret", "Portrait")
      : orientation === "landscape"
        ? t("Lanskap", "Landscape")
        : t("Otomatis", "Auto");
  const scaleLabel =
    scale === "readable"
      ? t("Utamakan terbaca", "Favor readability")
      : t("Muat halaman", "Fit to page");

  return (
    <DocumentTool
      toolId="xlsx-to-pdf"
      docKind="xlsx"
      accept={XLSX_ACCEPT}
      actionLabel={t("Excel ke PDF", "Excel to PDF")}
      processingLabel={t("Menyusun PDF", "Building PDF")}
      dropTitle={t("Tarik workbook Excel ke sini", "Drop an Excel workbook here")}
      dropTitleSelected={t("Ganti workbook Excel", "Replace the Excel workbook")}
      dropHint={t(
        "Satu file .xlsx, maksimal 50 MB. Atur kertas, orientasi, dan skala kolom.",
        "One .xlsx file, up to 50 MB. Pick paper, orientation, and column scaling.",
      )}
      dropHintSelected={t(
        "Workbook .xlsx siap diubah menjadi PDF.",
        "The .xlsx workbook is ready to convert to PDF.",
      )}
      buttonLabel={t("Pilih Excel", "Select Excel")}
      buttonLabelSelected={t("Ganti Excel", "Replace Excel")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / XLSX`, `${formatCount(file.size)} / XLSX`)
      }
      sideNote={t(
        "Sheet pertama yang dipilih menjadi judul halaman. Baris judul diulang di setiap halaman.",
        "The first selected sheet is used as the page title. The header row repeats on every page.",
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

          <Fieldset legend={t("Ukuran kertas", "Paper size")}>
            <RadioChips
              name="xlsx-to-pdf-paper"
              label={t("Ukuran kertas", "Paper size")}
              value={paper}
              options={PAPER_OPTIONS}
              onChange={(value) => setPaper(value as XlsxPdfPaper)}
              disabled={disabled}
            />
          </Fieldset>

          <Fieldset legend={t("Orientasi", "Orientation")}>
            <RadioChips
              name="xlsx-to-pdf-orientation"
              label={t("Orientasi", "Orientation")}
              value={orientation}
              options={ORIENTATION_OPTIONS.map((option) =>
                option.value === "auto"
                  ? { ...option, label: t("Otomatis", "Auto") }
                  : option.value === "portrait"
                    ? { ...option, label: t("Potret", "Portrait") }
                    : { ...option, label: t("Lanskap", "Landscape") },
              )}
              onChange={(value) => setOrientation(value as XlsxPdfOrientation)}
              disabled={disabled}
            />
          </Fieldset>

          <Fieldset legend={t("Skala kolom", "Column scaling")}>
            <RadioChips
              name="xlsx-to-pdf-scale"
              label={t("Skala kolom", "Column scaling")}
              value={scale}
              options={SCALE_OPTIONS.map((option) =>
                option.value === "fit"
                  ? { ...option, label: t("Muat halaman", "Fit to page") }
                  : { ...option, label: t("Utamakan terbaca", "Favor readability") },
              )}
              onChange={(value) => setScale(value as XlsxPdfScale)}
              disabled={disabled}
            />
          </Fieldset>

          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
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
        { label: t("Sheet", "Sheets"), value: sheetSummary },
        { label: t("Kertas", "Paper"), value: paperLabel },
        { label: t("Orientasi", "Orientation"), value: orientationLabel },
        { label: t("Skala", "Scale"), value: scaleLabel },
        {
          label: t("Nomor halaman", "Page numbers"),
          value: pageNumbers ? t("Ya", "Yes") : t("Tidak", "No"),
        },
      ]}
      onRun={async (file, report, signal) => {
        const output = await xlsxToPdf(
          file.file,
          {
            paper,
            orientation,
            scale,
            sheetIndex: sheetChoice === "all" ? "all" : Number(sheetChoice),
            pageNumbers,
            signal,
          },
          report,
        );
        const parts = [
          t(`${formatCount(output.pages)} halaman`, `${formatCount(output.pages)} pages`),
          t(`${formatCount(output.sheets)} sheet`, `${formatCount(output.sheets)} sheets`),
          t(`${formatCount(output.rows)} baris`, `${formatCount(output.rows)} rows`),
          t(
            `${formatCount(output.columns)} kolom`,
            `${formatCount(output.columns)} columns`,
          ),
        ];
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
