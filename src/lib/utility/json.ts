import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export type JsonIndent = "2" | "4" | "tab" | "minify";

export type JsonFormatOptions = {
  indent: JsonIndent;
  sortKeys: boolean;
};

export type JsonFormatResult = {
  output: string;
  valid: boolean;
  keyCount: number;
  maxDepth: number;
  byteLength: number;
};

export const MAX_JSON_CHARS = 2_000_000;
export const MAX_JSON_DEPTH = 128;

function measureJsonBracketDepth(raw: string): number {
  let depth = 0;
  let maxDepth = 0;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inString) {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;

    if (ch === "{" || ch === "[") {
      depth += 1;
      if (depth > maxDepth) maxDepth = depth;
      if (depth > MAX_JSON_DEPTH) {
        throw new AppError(
          "UTI-016",
          tPick(
            `Kedalaman JSON melebihi batas aman (${MAX_JSON_DEPTH} tingkat).`,
            `JSON nesting depth exceeds safe limit (${MAX_JSON_DEPTH} levels).`,
          ),
        );
      }
    } else if (ch === "}" || ch === "]") {
      depth = Math.max(0, depth - 1);
    }
  }

  return maxDepth;
}

function sortAndCount(
  value: unknown,
  sortKeys: boolean,
  depth = 0,
): { sorted: unknown; keys: number; maxDepth: number } {
  if (depth > MAX_JSON_DEPTH) {
    throw new AppError(
      "UTI-016",
      tPick(
        `Kedalaman JSON melebihi batas aman (${MAX_JSON_DEPTH} tingkat).`,
        `JSON nesting depth exceeds safe limit (${MAX_JSON_DEPTH} levels).`,
      ),
    );
  }

  if (Array.isArray(value)) {
    let keys = 0;
    let maxDepth = depth;
    const out = value.map((item) => {
      const res = sortAndCount(item, sortKeys, depth + 1);
      keys += res.keys;
      if (res.maxDepth > maxDepth) maxDepth = res.maxDepth;
      return res.sorted;
    });
    return { sorted: out, keys, maxDepth };
  }

  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const entryKeys = Object.keys(record);
    const orderedKeys = sortKeys ? [...entryKeys].sort() : entryKeys;
    const out: Record<string, unknown> = {};
    let keys = entryKeys.length;
    let maxDepth = depth;

    for (const k of orderedKeys) {
      const res = sortAndCount(record[k], sortKeys, depth + 1);
      keys += res.keys;
      if (res.maxDepth > maxDepth) maxDepth = res.maxDepth;
      // Guard against __proto__ pollution when reconstructing plain objects.
      Object.defineProperty(out, k, {
        value: res.sorted,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }

    return { sorted: out, keys, maxDepth };
  }

  return { sorted: value, keys: 0, maxDepth: depth };
}

export function formatJson(
  input: string,
  options: JsonFormatOptions,
): JsonFormatResult {
  if (input.trim().length === 0) {
    throw new AppError(
      "UTI-016",
      tPick("Tempel atau tulis JSON terlebih dahulu.", "Paste or write JSON first."),
    );
  }

  if (input.length > MAX_JSON_CHARS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Ukuran teks JSON terlalu besar (maksimal ${MAX_JSON_CHARS.toLocaleString("id-ID")} karakter).`,
        `JSON text is too large (maximum ${MAX_JSON_CHARS.toLocaleString("en-US")} characters).`,
      ),
    );
  }

  measureJsonBracketDepth(input);

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new AppError(
      "UTI-016",
      tPick(`JSON tidak valid: ${msg}`, `Invalid JSON: ${msg}`),
    );
  }

  const { sorted, keys, maxDepth } = sortAndCount(parsed, options.sortKeys);
  const indentArg =
    options.indent === "minify"
      ? undefined
      : options.indent === "tab"
        ? "\t"
        : options.indent === "4"
          ? 4
          : 2;

  const output = JSON.stringify(sorted, null, indentArg);
  const byteLength = new TextEncoder().encode(output).byteLength;

  return {
    output,
    valid: true,
    keyCount: keys,
    maxDepth,
    byteLength,
  };
}
