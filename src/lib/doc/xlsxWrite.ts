import JSZip from "jszip";
import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { ensureNotAborted, type ProgressFn } from "../types";
import { cleanXmlText, escapeXml } from "./ooxml";

export type XlsxSheetInput = {
  name: string;
  rows: string[][];
  header?: boolean;
};

export type CsvToXlsxOptions = {
  header?: boolean;
  signal?: AbortSignal;
};

export type CsvToXlsxResult = {
  blob: Blob;
  sheets: number;
  rows: number;
  columns: number;
};

const INVALID_SHEET_CHARS = /[\\/?*[\]:]/g;

export function sanitizeSheetName(name: string, fallback: string): string {
  const cleaned = name.replace(INVALID_SHEET_CHARS, " ").trim().slice(0, 31);
  return cleaned.length > 0 ? cleaned : fallback;
}

function uniqueSheetNames(names: string[]): string[] {
  const used = new Map<string, number>();
  return names.map((raw, index) => {
    const base = sanitizeSheetName(raw, `Sheet${index + 1}`);
    const count = used.get(base.toLowerCase()) ?? 0;
    used.set(base.toLowerCase(), count + 1);
    if (count === 0) return base;
    const suffix = ` (${count + 1})`;
    return `${base.slice(0, 31 - suffix.length)}${suffix}`;
  });
}

export function columnLetter(index: number): string {
  let value = index + 1;
  let output = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    output = String.fromCharCode(65 + remainder) + output;
    value = Math.floor((value - 1) / 26);
  }
  return output;
}

function isNumericCell(value: string): boolean {
  if (!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(value)) return false;
  if (value.replace("-", "").length > 15) return false;
  return Number.isFinite(Number(value));
}

function cellXml(
  value: string,
  columnIndex: number,
  rowIndex: number,
  headerStyle: boolean,
): string {
  if (value === "") return "";
  const ref = `${columnLetter(columnIndex)}${rowIndex + 1}`;
  const style = headerStyle ? ` s="1"` : "";

  if (!headerStyle && isNumericCell(value)) {
    return `<c r="${ref}"${style}><v>${value}</v></c>`;
  }

  return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(
    cleanXmlText(value),
  )}</t></is></c>`;
}

function worksheetXml(rows: string[][], useHeader: boolean): string {
  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const widths = Array.from({ length: columns }, (_, columnIndex) => {
    let maxLength = 8;
    for (const row of rows) {
      const length = (row[columnIndex] ?? "").length;
      if (length > maxLength) maxLength = length;
    }
    return Math.min(48, Math.max(9, maxLength + 2));
  });

  const cols =
    columns > 0
      ? `<cols>${widths
          .map(
            (width, index) =>
              `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`,
          )
          .join("")}</cols>`
      : "";

  const sheetViews = useHeader
    ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    : `<sheetViews><sheetView workbookViewId="0"/></sheetViews>`;

  const body = rows
    .map((row, rowIndex) => {
      const headerStyle = useHeader && rowIndex === 0;
      const cells = row
        .map((value, columnIndex) =>
          cellXml(value ?? "", columnIndex, rowIndex, headerStyle),
        )
        .join("");
      if (!cells) return "";
      return `<row r="${rowIndex + 1}">${cells}</row>`;
    })
    .filter(Boolean)
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${sheetViews}${cols}<sheetData>${body}</sheetData></worksheet>`;
}

function workbookXml(names: string[]): string {
  const sheets = names
    .map(
      (name, index) =>
        `<sheet name="${escapeXml(cleanXmlText(name))}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews><sheets>${sheets}</sheets></workbook>`;
}

function workbookRelsXml(count: number): string {
  const sheetRels = Array.from({ length: count }, (_, index) =>
    `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`,
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheetRels}<Relationship Id="rId${count + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
}

function rootRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`;
}

function stylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><color rgb="FF1C1B18"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FF1C1B18"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
}

function contentTypesXml(sheetCount: number): string {
  const sheets = Array.from(
    { length: sheetCount },
    (_, index) =>
      `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
}

function coreXml(): string {
  const now = new Date().toISOString().slice(0, 19) + "Z";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:creator>Utilo</dc:creator><cp:lastModifiedBy>Utilo</cp:lastModifiedBy><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
}

export async function buildXlsx(
  sheets: XlsxSheetInput[],
  onProgress?: ProgressFn,
  signal?: AbortSignal,
): Promise<Blob> {
  const validSheets = sheets.filter((sheet) => sheet.rows.length > 0);
  if (validSheets.length === 0) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Tidak ada data untuk diubah menjadi Excel.",
        "There is no data to convert into Excel.",
      ),
    );
  }

  ensureNotAborted(signal);
  const names = uniqueSheetNames(validSheets.map((sheet) => sheet.name));
  const zip = new JSZip();

  zip.file("[Content_Types].xml", contentTypesXml(validSheets.length));
  zip.file("_rels/.rels", rootRelsXml());
  zip.file("xl/workbook.xml", workbookXml(names));
  zip.file("xl/_rels/workbook.xml.rels", workbookRelsXml(validSheets.length));
  zip.file("xl/styles.xml", stylesXml());
  zip.file("docProps/core.xml", coreXml());

  validSheets.forEach((sheet, index) => {
    zip.file(
      `xl/worksheets/sheet${index + 1}.xml`,
      worksheetXml(sheet.rows, sheet.header === true),
    );
    onProgress?.({
      value: 10 + (index / validSheets.length) * 80,
      label: tPick(
        `Menulis sheet ${index + 1} dari ${validSheets.length}...`,
        `Writing sheet ${index + 1} of ${validSheets.length}...`,
      ),
    });
  });

  const blob = await zip.generateAsync({
    type: "blob",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  onProgress?.({ value: 100, label: tPick("Selesai", "Done") });
  return blob;
}

export async function csvRowsToXlsx(
  sheetName: string,
  rows: string[][],
  options: CsvToXlsxOptions,
  onProgress: ProgressFn,
): Promise<CsvToXlsxResult> {
  const blob = await buildXlsx(
    [{ name: sheetName, rows, header: options.header === true }],
    (event) =>
      onProgress({
        value: Math.min(96, event.value * 0.96),
        label: event.label,
      }),
    options.signal,
  );

  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  return {
    blob,
    sheets: 1,
    rows: rows.length,
    columns,
  };
}

export async function buildXlsxFromSheets(
  sheets: XlsxSheetInput[],
  signal?: AbortSignal,
): Promise<{ blob: Blob; sheets: number; rows: number; columns: number }> {
  const blob = await buildXlsx(sheets, undefined, signal);
  let rows = 0;
  let columns = 0;
  for (const sheet of sheets) {
    rows += sheet.rows.length;
    for (const row of sheet.rows) columns = Math.max(columns, row.length);
  }
  return { blob, sheets: sheets.length, rows, columns };
}
