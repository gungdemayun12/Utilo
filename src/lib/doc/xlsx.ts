import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { createZip } from "../fs/zip";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { toCsv, type CsvDelimiter } from "./csv";
import {
  NS,
  attribute,
  elements,
  firstChild,
  joinPartPath,
  openOfficeZip,
  readRelationships,
  readZipXml,
} from "./ooxml";

export type XlsxSheet = {
  name: string;
  rows: string[][];
  columns: number;
  hidden?: boolean;
};

export type XlsxWorkbook = {
  sheets: XlsxSheet[];
  date1904: boolean;
  styles: XlsxStyles;
};

export type XlsxStyles = {
  cellStyleFormats: number[];
  dateStyleIndexes: Set<number>;
};

export type XlsxToCsvOptions = {
  sheetIndex: number | "all";
  delimiter: CsvDelimiter;
  signal?: AbortSignal;
};

export type XlsxToCsvResult = {
  blob: Blob;
  extension: "csv" | "zip";
  sheets: number;
  rows: number;
  columns: number;
  skippedSheets: number;
};

const BUILTIN_DATE_FORMATS = new Set<number>([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
  45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57, 58,
]);

function collectText(element: Element): string {
  let text = "";
  for (const child of Array.from(element.children)) {
    if (child.namespaceURI !== NS.s) continue;
    if (child.localName === "rPh" || child.localName === "phoneticPr") continue;
    if (child.localName === "t") {
      text += child.textContent ?? "";
    } else if (child.localName === "r") {
      text += collectText(child);
    }
  }
  return text;
}

function parseSharedStrings(xml: Document | null): string[] {
  if (!xml) return [];
  return elements(xml, NS.s, "si").map((item) => collectText(item));
}

function isDateFormatCode(code: string): boolean {
  let cleaned = code
    .replace(/"[^"]*"/g, "")
    .replace(/\\./g, "")
    .replace(/_.?/g, "")
    .replace(/\*./g, "");
  cleaned = cleaned.replace(/\[[^\]]*\]/g, "");
  if (!cleaned) return false;
  if (/^general$/i.test(cleaned.trim())) return false;
  if (/^@$/.test(cleaned.trim())) return false;
  return /[ymdhs]/i.test(cleaned);
}

function parseStyles(xml: Document | null): XlsxStyles {
  if (!xml) {
    return { cellStyleFormats: [], dateStyleIndexes: new Set<number>() };
  }

  const customFormats = new Map<number, string>();
  for (const format of elements(xml, NS.s, "numFmt")) {
    const id = Number(attribute(format, "numFmtId") ?? "");
    const code = attribute(format, "formatCode") ?? "";
    if (Number.isFinite(id)) customFormats.set(id, code);
  }

  const cellXfs = elements(xml, NS.s, "cellXfs")[0] ?? null;
  const formats: number[] = [];
  const dateStyleIndexes = new Set<number>();

  if (cellXfs) {
    for (const xf of Array.from(cellXfs.children)) {
      if (xf.namespaceURI !== NS.s || xf.localName !== "xf") continue;
      const numFmtId = Number(attribute(xf, "numFmtId") ?? 0);
      formats.push(numFmtId);
      const custom = customFormats.get(numFmtId);
      const isDate =
        BUILTIN_DATE_FORMATS.has(numFmtId) ||
        (custom !== undefined && isDateFormatCode(custom));
      if (isDate) dateStyleIndexes.add(formats.length - 1);
    }
  }

  return { cellStyleFormats: formats, dateStyleIndexes };
}

function columnIndexFromRef(ref: string | null): number | null {
  if (!ref) return null;
  const match = /^([A-Z]+)/i.exec(ref);
  if (!match) return null;
  let value = 0;
  for (const char of match[1].toUpperCase()) {
    value = value * 26 + (char.charCodeAt(0) - 64);
  }
  return value - 1;
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

export function excelSerialToText(serial: number, date1904: boolean): string {
  if (!Number.isFinite(serial) || serial < 0) return String(serial);
  const wholeDays = Math.floor(serial);
  const fraction = serial - wholeDays;

  let base: number;
  if (date1904) {
    base = Date.UTC(1904, 0, 1);
  } else {
    base = Date.UTC(1899, 11, wholeDays >= 60 ? 30 : 31);
  }

  const date = new Date(base + wholeDays * 86_400_000);
  const year = date.getUTCFullYear();
  if (year < 1900 || year > 9999) return String(serial);

  const datePart = `${pad(year, 4)}-${pad(date.getUTCMonth() + 1)}-${pad(
    date.getUTCDate(),
  )}`;

  if (fraction <= 1e-6) return datePart;

  let seconds = Math.round(fraction * 86_400);
  if (seconds >= 86_400) seconds = 86_399;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const timePart =
    remainingSeconds === 0
      ? `${pad(hours)}:${pad(minutes)}`
      : `${pad(hours)}:${pad(minutes)}:${pad(remainingSeconds)}`;
  return `${datePart} ${timePart}`;
}

function parseCellValue(
  cell: Element,
  sharedStrings: string[],
  styles: XlsxStyles,
  date1904: boolean,
): string {
  const type = attribute(cell, "t") ?? "n";
  const valueElement = firstChild(cell, NS.s, "v");
  const rawValue = valueElement?.textContent ?? "";

  if (type === "inlineStr") {
    const inline = firstChild(cell, NS.s, "is");
    return inline ? collectText(inline) : "";
  }

  if (type === "s") {
    const index = Number(rawValue);
    return Number.isInteger(index) && index >= 0
      ? sharedStrings[index] ?? ""
      : "";
  }

  if (type === "b") {
    if (rawValue === "1" || rawValue.toLowerCase() === "true") return "TRUE";
    if (rawValue === "0" || rawValue.toLowerCase() === "false") return "FALSE";
    return rawValue;
  }

  if (type === "str" || type === "e" || type === "d") {
    return rawValue;
  }

  if (rawValue === "") return "";

  const styleIndex = Number(attribute(cell, "s") ?? -1);
  if (
    Number.isInteger(styleIndex) &&
    styles.dateStyleIndexes.has(styleIndex)
  ) {
    const numeric = Number(rawValue);
    if (Number.isFinite(numeric)) {
      return excelSerialToText(numeric, date1904);
    }
  }

  return rawValue;
}

function parseWorksheet(xml: Document, sharedStrings: string[], styles: XlsxStyles, date1904: boolean): { rows: string[][]; columns: number } {
  const sheetData = elements(xml, NS.s, "sheetData")[0] ?? null;
  if (!sheetData) return { rows: [], columns: 0 };

  const rows: string[][] = [];
  let columns = 0;

  for (const rowElement of Array.from(sheetData.children)) {
    if (rowElement.namespaceURI !== NS.s || rowElement.localName !== "row") {
      continue;
    }
    const row: string[] = [];
    let nextColumn = 0;

    for (const cell of Array.from(rowElement.children)) {
      if (cell.namespaceURI !== NS.s || cell.localName !== "c") continue;
      const refColumn = columnIndexFromRef(attribute(cell, "r"));
      const column = refColumn !== null ? refColumn : nextColumn;
      const value = parseCellValue(cell, sharedStrings, styles, date1904);
      while (row.length < column) row.push("");
      row[column] = value;
      nextColumn = column + 1;
    }

    // Hindari baris yang benar-benar kosong di akhir; tetap simpan baris tengah.
    rows.push(row);
    columns = Math.max(columns, row.length);
  }

  while (rows.length > 0 && rows[rows.length - 1].every((cell) => cell === "")) {
    rows.pop();
  }

  return { rows, columns };
}

export async function parseXlsx(
  file: Blob,
  onProgress?: ProgressFn,
): Promise<XlsxWorkbook> {
  const zip = await openOfficeZip(file);
  const workbookXml = await readZipXml(zip, "xl/workbook.xml");
  if (!workbookXml) {
    throw new AppError(
      "UTI-018",
      tPick(
        "File ini tidak memiliki isi Excel yang bisa dibaca. Simpan ulang sebagai XLSX.",
        "This file has no readable Excel content. Re-save it as XLSX.",
      ),
    );
  }

  const root = workbookXml.documentElement;
  const workbookPr = firstChild(root, NS.s, "workbookPr");
  const date1904 =
    attribute(workbookPr, "date1904") === "1" ||
    attribute(workbookPr, "date1904") === "true";

  const sharedXml = await readZipXml(zip, "xl/sharedStrings.xml");
  const sharedStrings = parseSharedStrings(sharedXml);
  const stylesXml = await readZipXml(zip, "xl/styles.xml");
  const styles = parseStyles(stylesXml);

  const rels = await readRelationships(zip, "xl/_rels/workbook.xml.rels");
  const sheetElements = elements(root, NS.s, "sheet");

  type SheetRef = { name: string; path: string; hidden: boolean };
  const sheetRefs: SheetRef[] = [];

  for (const sheet of sheetElements) {
    const name = attribute(sheet, "name") ?? `Sheet${sheetRefs.length + 1}`;
    const state = attribute(sheet, "state");
    const relId = attribute(sheet, "id", NS.r);
    const target = relId ? rels.get(relId) : null;
    const path = target
      ? joinPartPath("xl", target)
      : `xl/worksheets/sheet${sheetRefs.length + 1}.xml`;
    sheetRefs.push({
      name,
      path,
      hidden: state === "hidden" || state === "veryHidden",
    });
  }

  if (sheetRefs.length === 0) {
    const candidates = Object.keys(zip.files)
      .filter((path) => /^xl\/worksheets\/sheet\d+\.xml$/.test(path))
      .sort((a, b) => {
        const indexOf = (value: string) =>
          Number(/sheet(\d+)\.xml$/.exec(value)?.[1] ?? 0);
        return indexOf(a) - indexOf(b);
      });
    candidates.forEach((path, index) => {
      sheetRefs.push({
        name: `Sheet${index + 1}`,
        path,
        hidden: false,
      });
    });
  }

  if (sheetRefs.length === 0) {
    throw new AppError(
      "UTI-018",
      tPick(
        "Workbook ini tidak memiliki sheet.",
        "This workbook has no sheets.",
      ),
    );
  }

  const sheets: XlsxSheet[] = [];
  for (let index = 0; index < sheetRefs.length; index += 1) {
    const ref = sheetRefs[index];
    onProgress?.({
      value: 8 + (index / sheetRefs.length) * 82,
      label: tPick(
        `Membaca sheet "${ref.name}" (${index + 1}/${sheetRefs.length})...`,
        `Reading sheet "${ref.name}" (${index + 1}/${sheetRefs.length})...`,
      ),
    });
    const xml = await readZipXml(zip, ref.path);
    if (!xml) {
      sheets.push({ name: ref.name, rows: [], columns: 0, hidden: ref.hidden });
      continue;
    }
    const parsed = parseWorksheet(xml, sharedStrings, styles, date1904);
    sheets.push({
      name: ref.name,
      rows: parsed.rows,
      columns: parsed.columns,
      hidden: ref.hidden,
    });
  }

  if (sheets.every((sheet) => sheet.rows.length === 0)) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Workbook ini tidak berisi data.",
        "This workbook contains no data.",
      ),
    );
  }

  return { sheets, date1904, styles };
}

function safeFileStem(name: string): string {
  // eslint-disable-next-line no-control-regex -- strips control chars from sheet names
  const cleaned = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ").trim();
  return cleaned.length > 0 ? cleaned.slice(0, 60) : "sheet";
}

export async function xlsxToCsv(
  file: Blob,
  options: XlsxToCsvOptions,
  onProgress: ProgressFn,
): Promise<XlsxToCsvResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    onProgress({
      value: 4,
      label: tPick("Membuka workbook...", "Opening the workbook..."),
    });

    const workbook = await parseXlsx(file, (event) =>
      onProgress({
        value: event.value * 0.7,
        label: event.label,
      }),
    );
    ensureNotAborted(signal);

    const totalColumns = workbook.sheets.reduce(
      (max, sheet) => Math.max(max, sheet.columns),
      0,
    );

    if (options.sheetIndex === "all") {
      const nonEmpty = workbook.sheets.filter((sheet) => sheet.rows.length > 0);
      if (nonEmpty.length === 0) {
        throw new AppError(
          "UTI-019",
          tPick(
            "Workbook ini tidak berisi data.",
            "This workbook contains no data.",
          ),
        );
      }

      if (nonEmpty.length === 1) {
        const sheet = nonEmpty[0];
        const csv = toCsv(sheet.rows, options.delimiter);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        onProgress({ value: 100, label: tPick("Selesai", "Done") });
        return {
          blob,
          extension: "csv",
          sheets: 1,
          rows: sheet.rows.length,
          columns: sheet.columns,
          skippedSheets: workbook.sheets.length - 1,
        };
      }

      const usedNames = new Set<string>();
      const entries = nonEmpty.map((sheet) => {
        let stem = safeFileStem(sheet.name);
        let candidate = stem;
        let counter = 2;
        while (usedNames.has(candidate.toLowerCase())) {
          candidate = `${stem}-${counter}`;
          counter += 1;
        }
        usedNames.add(candidate.toLowerCase());
        stem = candidate;
        return {
          name: `${stem}.csv`,
          blob: new Blob([toCsv(sheet.rows, options.delimiter)], {
            type: "text/csv;charset=utf-8",
          }),
        };
      });

      ensureNotAborted(signal);
      const zip = await createZip(entries, (event) =>
        onProgress({
          value: 72 + event.value * 0.26,
          label: tPick("Mengemas ZIP...", "Packaging ZIP..."),
        }),
      );
      const rows = nonEmpty.reduce((sum, sheet) => sum + sheet.rows.length, 0);
      onProgress({ value: 100, label: tPick("Selesai", "Done") });
      return {
        blob: zip,
        extension: "zip",
        sheets: nonEmpty.length,
        rows,
        columns: totalColumns,
        skippedSheets: workbook.sheets.length - nonEmpty.length,
      };
    }

    const sheet = workbook.sheets[options.sheetIndex];
    if (!sheet) {
      throw new AppError(
        "UTI-020",
        tPick(
          "Sheet yang dipilih tidak ditemukan.",
          "The selected sheet was not found.",
        ),
      );
    }
    if (sheet.rows.length === 0) {
      throw new AppError(
        "UTI-019",
        tPick(
          `Sheet "${sheet.name}" kosong.`,
          `Sheet "${sheet.name}" is empty.`,
        ),
      );
    }

    onProgress({
      value: 80,
      label: tPick("Menulis CSV...", "Writing CSV..."),
    });
    const csv = toCsv(sheet.rows, options.delimiter);
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob: new Blob([csv], { type: "text/csv;charset=utf-8" }),
      extension: "csv",
      sheets: 1,
      rows: sheet.rows.length,
      columns: sheet.columns,
      skippedSheets: workbook.sheets.length - 1,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw error;
  }
}
