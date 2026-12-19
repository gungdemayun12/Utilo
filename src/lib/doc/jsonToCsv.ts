import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { toCsv, type CsvDelimiter } from "./csv";

export type JsonToCsvOptions = {
  delimiter: CsvDelimiter;
  header: boolean;
  flatten: boolean;
};

export type JsonToCsvMode = "objects" | "arrays" | "object" | "values";

export type JsonToCsvResult = {
  text: string;
  rows: number;
  columns: number;
  mode: JsonToCsvMode;
};

const MAX_JSON_CSV_CHARS = 8_000_000;

type Cell = string | number | boolean | null;

function scalarToCell(value: unknown): Cell {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  return null;
}

function cellToString(value: Cell | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function flattenRecord(
  value: Record<string, unknown>,
  prefix: string,
  flatten: boolean,
): Map<string, Cell> {
  const out = new Map<string, Cell>();
  const entries = Object.entries(value);

  if (!flatten) {
    for (const [key, item] of entries) {
      const scalar = scalarToCell(item);
      out.set(prefix ? `${prefix}.${key}` : key, scalar ?? JSON.stringify(item));
    }
    return out;
  }

  let assignedPrefix = false;
  for (const [key, item] of entries) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(item)) {
      out.set(path, JSON.stringify(item));
    } else if (item !== null && typeof item === "object") {
      const nested = flattenRecord(item as Record<string, unknown>, path, true);
      if (nested.size === 0) {
        out.set(path, "{}");
      } else {
        for (const [nestedKey, nestedValue] of nested) {
          out.set(nestedKey, nestedValue);
        }
      }
    } else {
      out.set(path, scalarToCell(item));
    }
    assignedPrefix = true;
  }

  // Empty nested object at root still needs a column so the row is not lost.
  if (!assignedPrefix && prefix) {
    out.set(prefix, "{}");
  }
  return out;
}

function buildRows(
  data: unknown,
  options: JsonToCsvOptions,
): { rows: string[][]; mode: JsonToCsvMode; dataRows: number } {
  if (Array.isArray(data)) {
    if (data.length === 0) {
      throw new AppError(
        "UTI-019",
        tPick("Array JSON ini kosong.", "This JSON array is empty."),
      );
    }

    const allObjects = data.every(
      (item) => item !== null && typeof item === "object" && !Array.isArray(item),
    );
    const allArrays = data.every((item) => Array.isArray(item));

    if (allObjects) {
      const flattened = data.map((item) =>
        flattenRecord(item as Record<string, unknown>, "", options.flatten),
      );
      const keys: string[] = [];
      const used = new Set<string>();
      for (const record of flattened) {
        for (const key of record.keys()) {
          if (!used.has(key)) {
            used.add(key);
            keys.push(key);
          }
        }
      }
      const body = flattened.map((record) =>
        keys.map((key) => cellToString(record.get(key))),
      );
      const rows = options.header ? [keys, ...body] : body;
      return { rows, mode: "objects", dataRows: body.length };
    }

    if (allArrays) {
      const body = (data as unknown[][]).map((row) =>
        row.map((value) => {
          const scalar = scalarToCell(value);
          return scalar ?? JSON.stringify(value);
        }).map((value) => (value === null ? "" : String(value))),
      );
      const width = body.reduce((max, row) => Math.max(max, row.length), 0);
      const padded = body.map((row) => [
        ...row,
        ...Array.from({ length: width - row.length }, () => ""),
      ]);
      let rows = padded;
      let dataRows = padded.length;
      if (options.header && padded.length > 0) {
        const headerRow = (padded[0] ?? []).map((value, index) => {
          const cleaned = value.trim();
          return cleaned || `column${index + 1}`;
        });
        rows = [headerRow, ...padded.slice(1)];
        dataRows = padded.length - 1;
      }
      return { rows, mode: "arrays", dataRows };
    }

    const body = data.map((value) => {
      const scalar = scalarToCell(value);
      return [cellToString(scalar ?? JSON.stringify(value))];
    });
    const rows = options.header ? [["value"], ...body] : body;
    return { rows, mode: "values", dataRows: body.length };
  }

  if (data !== null && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const keys = Object.keys(record);
    if (keys.length === 0) {
      throw new AppError(
        "UTI-019",
        tPick("Objek JSON ini kosong.", "This JSON object is empty."),
      );
    }
    const flattened = flattenRecord(record, "", options.flatten);
    const columnKeys = [...flattened.keys()];
    const row = columnKeys.map((key) => cellToString(flattened.get(key)));
    const rows = options.header ? [columnKeys, row] : [row];
    return { rows, mode: "object", dataRows: 1 };
  }

  throw new AppError(
    "UTI-016",
    tPick(
      "JSON harus berupa array atau objek.",
      "JSON must be an array or an object.",
    ),
  );
}

export function jsonToCsv(rawText: string, options: JsonToCsvOptions): JsonToCsvResult {
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const trimmed = text.trim();
  if (trimmed === "") {
    throw new AppError(
      "UTI-019",
      tPick("Tempel JSON yang mau diubah.", "Paste the JSON you want to convert."),
    );
  }
  if (rawText.length > MAX_JSON_CSV_CHARS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Teks JSON terlalu besar (maksimal ${MAX_JSON_CSV_CHARS.toLocaleString("id-ID")} karakter).`,
        `JSON text is too large (maximum ${MAX_JSON_CSV_CHARS.toLocaleString("en-US")} characters).`,
      ),
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new AppError(
      "UTI-016",
      tPick(`JSON tidak valid: ${message}`, `Invalid JSON: ${message}`),
    );
  }

  const { rows, mode, dataRows } = buildRows(parsed, options);
  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const csv = toCsv(rows, options.delimiter);

  return {
    text: csv,
    rows: Math.max(0, dataRows),
    columns,
    mode,
  };
}
