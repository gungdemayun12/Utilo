import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { PAPER_SIZES, type PaperSize } from "../image/toPdf";

export type TextToPdfOptions = {
  paper: Exclude<PaperSize, "image">;
  fontSize: number;
  margin: number;
  lineSpacing: number;
  fontFamily: "sans" | "serif" | "mono";
  signal?: AbortSignal;
};

export type TextToPdfResult = {
  blob: Blob;
  pages: number;
  lines: number;
  characters: number;
  replacedCharacters: number;
};

const FONT_MAP = {
  sans: StandardFonts.Helvetica,
  serif: StandardFonts.TimesRoman,
  mono: StandardFonts.Courier,
} as const;

/**
 * Mengubah teks biasa menjadi PDF berformat.
 *
 * StandardFonts di pdf-lib hanya mendukung WinAnsi, jadi karakter di luar
 * rentang itu diganti dengan padanan terdekat atau dihilangkan. Jumlah
 * penggantian dilaporkan supaya pengguna tahu ada karakter yang disederhanakan.
 */
export async function textToPdf(
  text: string,
  options: TextToPdfOptions,
  onProgress: ProgressFn,
): Promise<TextToPdfResult> {
  const { signal } = options;

  try {
    if (text.trim().length === 0) {
      throw new AppError(
        "UTI-016",
        tPick("Tulis teks terlebih dahulu.", "Write some text first."),
      );
    }

    ensureNotAborted(signal);
    onProgress({ value: 10, label: tPick("Menyiapkan halaman...", "Preparing pages...") });

    const document = await PDFDocument.create();
    const font = await document.embedFont(FONT_MAP[options.fontFamily]);

    const pageSize = PAPER_SIZES[options.paper];
    const margin = Math.min(
      Math.max(options.margin, 18),
      Math.min(pageSize.width, pageSize.height) / 3,
    );
    const fontSize = Math.min(Math.max(options.fontSize, 7), 32);
    const lineHeight = fontSize * options.lineSpacing;
    const maxWidth = pageSize.width - margin * 2;
    const maxLines = Math.max(1, Math.floor((pageSize.height - margin * 2) / lineHeight));

    const { lines: wrapped, replaced: replacedCharacters } = wrapText(
      text,
      font,
      fontSize,
      maxWidth,
    );

    if (wrapped.length === 0) {
      wrapped.push("");
    }

    const pages = Math.ceil(wrapped.length / maxLines);
    let cursor = 0;

    for (let pageIndex = 0; pageIndex < pages; pageIndex += 1) {
      ensureNotAborted(signal);
      const page = document.addPage([pageSize.width, pageSize.height]);

      for (let lineIndex = 0; lineIndex < maxLines; lineIndex += 1) {
        const line = wrapped[cursor];
        cursor += 1;
        if (line === undefined) break;
        if (line.length === 0) continue;

        const y = pageSize.height - margin - fontSize - lineIndex * lineHeight;
        page.drawText(line, {
          x: margin,
          y,
          size: fontSize,
          font,
          color: rgb(0.11, 0.11, 0.1),
        });
      }

      onProgress({
        value: 12 + ((pageIndex + 1) / pages) * 80,
        label: tPick(
          `Menulis halaman ${pageIndex + 1} dari ${pages}`,
          `Writing page ${pageIndex + 1} of ${pages}`,
        ),
      });
    }

    document.setProducer("Utilo");
    document.setCreator("Utilo");
    document.setAuthor("");
    document.setSubject("");
    document.setKeywords([]);
    onProgress({ value: 95, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    const bytes = await document.save({ useObjectStreams: true });
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages,
      lines: wrapped.length,
      characters: text.length,
      replacedCharacters,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}

/**
 * Karakter Windows-1252 (WinAnsi) yang aman untuk StandardFonts, beserta
 * padanan pengganti untuk karakter umum di luar rentang.
 */
const REPLACEMENTS: Record<string, string> = {
  "\u2018": "'",
  "\u2019": "'",
  "\u201A": "'",
  "\u201C": '"',
  "\u201D": '"',
  "\u201E": '"',
  "\u2013": "-",
  "\u2014": "-",
  "\u2015": "-",
  "\u2026": "...",
  "\u2022": "-",
  "\u00A0": " ",
  "\u2002": " ",
  "\u2003": " ",
  "\u2009": " ",
  "\u2190": "<-",
  "\u2192": "->",
  "\u00D7": "x",
  "\t": "    ",
  "\r\n": "\n",
  "\r": "\n",
};

/** Normalisasi teks: ganti karakter di luar WinAnsi dengan padanannya. */
export function sanitizeForWinAnsi(text: string): {
  text: string;
  replaced: number;
} {
  let replaced = 0;
  let result = "";

  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;

    if (REPLACEMENTS[char] !== undefined) {
      result += REPLACEMENTS[char];
      continue;
    }

    if (char === "\n") {
      result += "\n";
      continue;
    }

    // WinAnsi mencakup 0x20..0x7E, 0xA0..0xFF, ditambah beberapa simbol 0x80..0x9F.
    const safe =
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa0 && code <= 0xff) ||
      (code >= 0x80 && code <= 0x9f && WIN_ANSI_BONUS.has(code));

    if (safe) {
      result += char;
    } else {
      replaced += 1;
    }
  }

  return { text: result, replaced };
}

const WIN_ANSI_BONUS = new Set([
  0x20ac, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039,
  0x152, 0x17d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122,
  0x161, 0x203a, 0x153, 0x17e, 0x178,
]);

export type MeasurableFont = {
  widthOfTextAtSize: (text: string, size: number) => number;
};

/** Pecah teks menjadi baris yang muat di lebar halaman. */
export function wrapText(
  raw: string,
  font: MeasurableFont,
  fontSize: number,
  maxWidth: number,
): { lines: string[]; replaced: number } {
  const { text, replaced } = sanitizeForWinAnsi(raw);
  const lines: string[] = [];

  for (const paragraph of text.split("\n")) {
    if (paragraph.length === 0) {
      lines.push("");
      continue;
    }

    const words = paragraph.split(/(\s+)/).filter((token) => token.length > 0);
    let line = "";

    for (const word of words) {
      const candidate = line + word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        line = candidate;
        continue;
      }

      if (line.trim().length > 0) {
        lines.push(line.trimEnd());
        line = "";
      }

      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        line = word.trimStart();
        continue;
      }

      // Kata yang lebih panjang dari halaman: potong per karakter.
      let chunk = "";
      for (const char of word) {
        const next = chunk + char;
        if (font.widthOfTextAtSize(next, fontSize) <= maxWidth) {
          chunk = next;
        } else {
          if (chunk.length > 0) lines.push(chunk);
          chunk = char;
        }
      }
      line = chunk;
    }

    lines.push(line.trimEnd());
  }

  // Buang baris kosong di akhir teks.
  while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();

  return { lines, replaced };
}
