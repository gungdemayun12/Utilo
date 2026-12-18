export type CsvDelimiter = "," | ";" | "\t" | "|";

export const CSV_DELIMITERS: CsvDelimiter[] = [",", ";", "\t", "|"];

export function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function countUnquoted(text: string, delimiter: string, limit = 12): number[] {
  const counts: number[] = [];
  let current = 0;
  let inQuotes = false;
  let seen = 0;

  for (let index = 0; index < text.length && seen < limit; index += 1) {
    const char = text[index];
    if (char === '"') {
      if (inQuotes && text[index + 1] === '"') {
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (!inQuotes && char === delimiter) {
      current += 1;
    } else if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      counts.push(current);
      current = 0;
      seen += 1;
    }
  }
  if (current > 0 || counts.length === 0) counts.push(current);
  return counts;
}

function delimiterScore(counts: number[]): number {
  const meaningful = counts.filter((count) => count > 0);
  if (meaningful.length === 0) return 0;
  const frequency = new Map<number, number>();
  for (const count of meaningful) {
    frequency.set(count, (frequency.get(count) ?? 0) + 1);
  }
  let best = 0;
  for (const [count, occurrences] of frequency) {
    best = Math.max(best, count * 100 + occurrences);
  }
  return best;
}

export function detectDelimiter(rawText: string): CsvDelimiter {
  const sample = stripBom(rawText).slice(0, 16_000);
  let best: CsvDelimiter = ",";
  let bestScore = -1;

  for (const delimiter of CSV_DELIMITERS) {
    const score = delimiterScore(countUnquoted(sample, delimiter));
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

export function parseCsv(rawText: string, delimiter: CsvDelimiter): string[][] {
  const text = stripBom(rawText);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  let index = 0;

  const pushCell = () => {
    row.push(cell);
    cell = "";
  };
  const pushRow = () => {
    pushCell();
    rows.push(row);
    row = [];
  };

  while (index < text.length) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        index += 1;
        continue;
      }
      cell += char;
      index += 1;
      continue;
    }

    if (char === '"' && cell.length === 0) {
      inQuotes = true;
      index += 1;
      continue;
    }

    if (char === delimiter) {
      pushCell();
      index += 1;
      continue;
    }

    if (char === "\r" || char === "\n") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      pushRow();
      index += 1;
      continue;
    }

    cell += char;
    index += 1;
  }

  if (cell.length > 0 || row.length > 0) {
    pushRow();
  }

  // Buang baris kosong di bagian akhir (artefak newline terakhir).
  while (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0].trim() === "") {
      rows.pop();
    } else {
      break;
    }
  }

  return rows;
}

export function escapeCsvCell(value: string, delimiter: string): string {
  const needsQuotes =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r") ||
    value !== value.trim();

  if (!needsQuotes) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

export function toCsv(rows: string[][], delimiter: CsvDelimiter): string {
  return rows
    .map((row) => row.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter))
    .join("\r\n");
}

export function readTextTable(rawText: string): {
  rows: string[][];
  delimiter: CsvDelimiter;
  columns: number;
} {
  const delimiter = detectDelimiter(rawText);
  const rows = parseCsv(rawText, delimiter);
  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  return { rows, delimiter, columns };
}

export function padRows(rows: string[][], columns: number): string[][] {
  return rows.map((row) => {
    if (row.length >= columns) return row;
    return [...row, ...Array.from({ length: columns - row.length }, () => "")];
  });
}
