import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { parseXlsx, type XlsxSheet } from "./xlsx";

export type XlsxJsonShape = "objects" | "arrays";

export type XlsxToJsonOptions = {
  sheetIndex: number | "all";
  header: boolean;
  shape: XlsxJsonShape;
  pretty: boolean;
  signal?: AbortSignal;
};

export type XlsxToJsonResult = {
  text: string;
  sheets: number;
  rows: number;
  columns: number;
  topLevel: "array" | "object";
};

const NUMERIC = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

function coerce(value: string): string | number {
  if (!NUMERIC.test(value)) return value;
  if (value.replace("-", "").length > 15) return value;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : value;
}

function uniqueKey(base: string, fallback: string, used: Set<string>): string {
  const cleaned = base.trim() || fallback;
  if (!used.has(cleaned)) {
    used.add(cleaned);
    return cleaned;
  }
  let counter = 2;
  while (used.has(`${cleaned}_${counter}`)) counter += 1;
  const key = `${cleaned}_${counter}`;
  used.add(key);
  return key;
}

export function rowsToJson(
  rows: string[][],
  header: boolean,
  shape: XlsxJsonShape,
): unknown {
  if (rows.length === 0) return [];

  if (shape === "arrays") {
    const body = header ? rows.slice(1) : rows;
    return body.map((row) => row.map(coerce));
  }

  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const dataRows = header ? rows.slice(1) : rows;
  const keys: string[] = [];
  const used = new Set<string>();

  if (header) {
    const nameRow = rows[0] ?? [];
    for (let index = 0; index < width; index += 1) {
      keys.push(uniqueKey(nameRow[index] ?? "", `kolom${index + 1}`, used));
    }
  } else {
    for (let index = 0; index < width; index += 1) {
      keys.push(uniqueKey(`kolom${index + 1}`, `kolom${index + 1}`, used));
    }
  }

  return dataRows.map((row) => {
    const item: Record<string, string | number> = {};
    keys.forEach((key, index) => {
      item[key] = coerce(row[index] ?? "");
    });
    return item;
  });
}

function dataRowCount(sheet: XlsxSheet, header: boolean): number {
  if (header) return Math.max(0, sheet.rows.length - 1);
  return sheet.rows.length;
}

export async function xlsxToJson(
  file: Blob,
  options: XlsxToJsonOptions,
  onProgress: ProgressFn,
): Promise<XlsxToJsonResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    onProgress({
      value: 4,
      label: tPick("Membuka workbook...", "Opening the workbook..."),
    });
    const workbook = await parseXlsx(file, (event) =>
      onProgress({
        value: 4 + event.value * 0.7,
        label: event.label,
      }),
    );
    ensureNotAborted(signal);

    if (options.sheetIndex === "all") {
      const nonEmpty = workbook.sheets.filter((sheet) =>
        sheet.rows.some((row) => row.some((cell) => cell.trim() !== "")),
      );
      if (nonEmpty.length === 0) {
        throw new AppError(
          "UTI-019",
          tPick(
            "Workbook ini tidak berisi data.",
            "This workbook contains no data.",
          ),
        );
      }

      const totalColumns = nonEmpty.reduce(
        (max, sheet) => Math.max(max, sheet.columns),
        0,
      );

      if (nonEmpty.length === 1) {
        const sheet = nonEmpty[0]!;
        const data = rowsToJson(sheet.rows, options.header, options.shape);
        onProgress({
          value: 88,
          label: tPick("Menulis JSON...", "Writing JSON..."),
        });
        return {
          text: options.pretty
            ? JSON.stringify(data, null, 2)
            : JSON.stringify(data),
          sheets: 1,
          rows: dataRowCount(sheet, options.header),
          columns: totalColumns,
          topLevel: "array",
        };
      }

      const result: Record<string, unknown> = {};
      const usedNames = new Set<string>();
      let rows = 0;
      for (const sheet of nonEmpty) {
        const base = sheet.name.trim() || "Sheet";
        let key = base;
        let counter = 2;
        while (usedNames.has(key)) {
          key = `${base}_${counter}`;
          counter += 1;
        }
        usedNames.add(key);
        result[key] = rowsToJson(sheet.rows, options.header, options.shape);
        rows += dataRowCount(sheet, options.header);
      }
      ensureNotAborted(signal);
      onProgress({
        value: 88,
        label: tPick("Menulis JSON...", "Writing JSON..."),
      });
      return {
        text: options.pretty
          ? JSON.stringify(result, null, 2)
          : JSON.stringify(result),
        sheets: nonEmpty.length,
        rows,
        columns: totalColumns,
        topLevel: "object",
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
    if (!sheet.rows.some((row) => row.some((cell) => cell.trim() !== ""))) {
      throw new AppError(
        "UTI-019",
        tPick(
          `Sheet "${sheet.name}" kosong.`,
          `Sheet "${sheet.name}" is empty.`,
        ),
      );
    }

    const data = rowsToJson(sheet.rows, options.header, options.shape);
    onProgress({
      value: 88,
      label: tPick("Menulis JSON...", "Writing JSON..."),
    });
    return {
      text: options.pretty
        ? JSON.stringify(data, null, 2)
        : JSON.stringify(data),
      sheets: 1,
      rows: dataRowCount(sheet, options.header),
      columns: sheet.columns,
      topLevel: "array",
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
