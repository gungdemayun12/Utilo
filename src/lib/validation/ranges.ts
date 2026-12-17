import { tPick } from "../i18n/locale";

export type ParsedRanges = {
  pages: number[];
  duplicates: number[];
};

export class RangeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RangeError";
  }
}

export function parsePageRanges(input: string, totalPages: number): ParsedRanges {
  if (totalPages <= 0) {
    throw new RangeError(
      tPick(
        "PDF ini tidak punya halaman yang bisa dipilih.",
        "This PDF has no selectable pages.",
      ),
    );
  }

  const tokens = input
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);

  if (tokens.length === 0) {
    throw new RangeError(
      tPick(
        "Isi rentang halaman, contoh 1-3, 5.",
        "Enter a page range, e.g. 1-3, 5.",
      ),
    );
  }

  const pages: number[] = [];
  const seen = new Set<number>();
  const duplicates: number[] = [];

  for (const token of tokens) {
    if (!/^\d+(\s*-\s*\d+)?$/.test(token)) {
      throw new RangeError(
        tPick(
          `Rentang "${token}" tidak valid. Gunakan contoh 1-3, 5, atau 7-9.`,
          `Range "${token}" is invalid. Use formats like 1-3, 5, or 7-9.`,
        ),
      );
    }

    const parts = token.split("-").map((part) => Number(part.trim()));

    if (parts.length === 1) {
      const page = parts[0];
      if (!Number.isInteger(page) || page < 1 || page > totalPages) {
        throw new RangeError(
          tPick(
            `Halaman ${page} di luar batas. PDF ini punya ${totalPages} halaman.`,
            `Page ${page} is out of bounds. This PDF has ${totalPages} pages.`,
          ),
        );
      }
      pushPage(page);
      continue;
    }

    const start = parts[0];
    const end = parts[1];

    if (start > end) {
      throw new RangeError(
        tPick(
          `Rentang ${token} terbalik. Tulis halaman kecil dulu.`,
          `Range ${token} is reversed. Put the smaller page first.`,
        ),
      );
    }

    if (start < 1 || end > totalPages) {
      throw new RangeError(
        tPick(
          `Rentang ${token} di luar batas. PDF ini punya ${totalPages} halaman.`,
          `Range ${token} is out of bounds. This PDF has ${totalPages} pages.`,
        ),
      );
    }

    for (let page = start; page <= end; page += 1) {
      pushPage(page);
    }
  }

  if (pages.length === 0) {
    throw new RangeError(
      tPick("Tidak ada halaman yang dipilih.", "No pages selected."),
    );
  }

  return { pages, duplicates };

  function pushPage(page: number) {
    if (seen.has(page)) {
      duplicates.push(page);
      return;
    }
    seen.add(page);
    pages.push(page);
  }
}

export function describePages(pages: number[]): string {
  if (pages.length === 0) return tPick("Belum ada halaman", "No pages selected");
  if (pages.length === 1) return tPick(`Halaman ${pages[0]}`, `Page ${pages[0]}`);
  return tPick(`${pages.length} halaman dipilih`, `${pages.length} pages selected`);
}

export function formatRangePreview(pages: number[]): string {
  if (pages.length === 0) return "";
  if (pages.length <= 8) return pages.join(", ");

  const sorted = [...pages].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let previous = sorted[0];

  for (let index = 1; index < sorted.length; index += 1) {
    const page = sorted[index];
    if (page === previous + 1) {
      previous = page;
      continue;
    }
    ranges.push(start === previous ? String(start) : `${start}-${previous}`);
    start = page;
    previous = page;
  }

  ranges.push(start === previous ? String(start) : `${start}-${previous}`);
  return ranges.join(", ");
}
