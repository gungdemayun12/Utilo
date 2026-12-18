import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
  type RGB,
} from "pdf-lib";
import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { PAPER_SIZES } from "../image/toPdf";
import { sanitizeForWinAnsi } from "../pdf/textToPdf";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import {
  parseDocx,
  type DocxBlock,
  type DocxDocument,
  type DocxParagraph,
  type DocxRun,
  type DocxTable,
  type DocxTableCell,
} from "./docx";

export type DocxPaper = "auto" | "a4" | "f4" | "letter";

export type DocxToPdfOptions = {
  paper: DocxPaper;
  pageNumbers: boolean;
  fontScale?: number;
  signal?: AbortSignal;
};

export type DocxToPdfResult = {
  blob: Blob;
  pages: number;
  paragraphs: number;
  tables: number;
  imagesSkipped: number;
  replacedCharacters: number;
};

type FontFamily = "sans" | "serif" | "mono";

type FontSet = {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  boldItalic: PDFFont;
};

type Fonts = Record<FontFamily, FontSet>;

type DrawRun = {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: RGB;
  colorHex: string;
  size: number;
  family: FontFamily;
};

type Line = {
  segments: DrawRun[];
  width: number;
  height: number;
};

type RenderState = {
  document: PDFDocument;
  page: PDFPage;
  y: number;
  pageWidth: number;
  pageHeight: number;
  margins: { top: number; right: number; bottom: number; left: number };
  contentWidth: number;
  baseSize: number;
  fonts: Fonts;
  replaced: number;
};

const INK = rgb(0.11, 0.106, 0.094);
const INK_HEX = "#1c1b18";
const MUTED = rgb(0.46, 0.44, 0.4);
const BORDER = rgb(0.74, 0.71, 0.66);
const HEADER_FILL = rgb(0.95, 0.94, 0.92);

const HEADING_SCALE = [1.75, 1.5, 1.3, 1.15, 1.05, 1] as const;

function hexToRgb(hex: string): { color: RGB; hex: string } | null {
  if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
  const value = Number.parseInt(hex, 16);
  return {
    color: rgb(((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255),
    hex: `#${hex.toLowerCase()}`,
  };
}

function familyOf(name: string | null): FontFamily {
  if (!name) return "sans";
  const lower = name.toLowerCase();
  if (lower.includes("courier") || lower.includes("consol") || lower.includes("mono")) {
    return "mono";
  }
  if (
    lower.includes("times") ||
    lower.includes("georgia") ||
    lower.includes("garamond") ||
    lower.includes("cambria") ||
    lower.includes("book")
  ) {
    return "serif";
  }
  return "sans";
}

function fontOf(
  fonts: Fonts,
  family: FontFamily,
  bold: boolean,
  italic: boolean,
): PDFFont {
  const set = fonts[family];
  if (bold && italic) return set.boldItalic;
  if (bold) return set.bold;
  if (italic) return set.italic;
  return set.regular;
}

function measure(font: PDFFont, text: string, size: number): number {
  return font.widthOfTextAtSize(text, size);
}

function toDrawRun(
  run: DocxRun,
  baseSize: number,
  heading: number,
): { draw: DrawRun; replaced: number } {
  const scale = heading > 0 ? HEADING_SCALE[Math.min(heading, 6) - 1] : 1;
  const size = Math.min(
    48,
    Math.max(6, run.size ?? (heading > 0 ? baseSize * scale : baseSize)),
  );
  const sanitized = sanitizeForWinAnsi(run.text.replace(/\r\n?/g, "\n"));
  const parsedColor = run.color ? hexToRgb(run.color) : null;

  return {
    draw: {
      text: sanitized.text,
      bold: run.bold || heading > 0,
      italic: run.italic,
      underline: run.underline,
      strike: run.strike,
      color: parsedColor?.color ?? INK,
      colorHex: parsedColor?.hex ?? INK_HEX,
      size,
      family: familyOf(run.family),
    },
    replaced: sanitized.replaced,
  };
}

function sameStyle(a: DrawRun, b: DrawRun): boolean {
  return (
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.strike === b.strike &&
    a.colorHex === b.colorHex &&
    a.size === b.size &&
    a.family === b.family
  );
}

function appendSegment(line: Line, style: DrawRun, text: string): void {
  if (!text) return;
  const last = line.segments[line.segments.length - 1];
  if (last && sameStyle(last, style)) {
    last.text += text;
    return;
  }
  line.segments.push({ ...style, text });
}

function trimLine(line: Line, fonts: Fonts): void {
  while (line.segments.length > 0) {
    const last = line.segments[line.segments.length - 1];
    last.text = last.text.replace(/\s+$/, "");
    if (last.text.length > 0) break;
    line.segments.pop();
  }

  line.width = line.segments.reduce((sum, segment) => {
    const font = fontOf(fonts, segment.family, segment.bold, segment.italic);
    return sum + measure(font, segment.text, segment.size);
  }, 0);
  line.height = line.segments.reduce(
    (max, segment) => Math.max(max, segment.size * 1.32),
    0,
  );
}

function layoutRuns(
  runs: DrawRun[],
  maxWidth: number,
  baseSize: number,
  fonts: Fonts,
): Line[] {
  const lines: Line[] = [];
  let current: Line = { segments: [], width: 0, height: 0 };
  let currentWidth = 0;

  const finish = (force: boolean) => {
    trimLine(current, fonts);
    if (force || current.segments.length > 0) {
      if (current.height === 0) current.height = baseSize * 1.32;
      lines.push(current);
    }
    current = { segments: [], width: 0, height: 0 };
    currentWidth = 0;
  };

  const addToken = (style: DrawRun, text: string, font: PDFFont) => {
    const width = measure(font, text, style.size);
    if (currentWidth + width > maxWidth && current.segments.length > 0) {
      finish(false);
    }
    appendSegment(current, style, text);
    currentWidth += width;
    current.width = currentWidth;
    current.height = Math.max(current.height, style.size * 1.32);
  };

  for (const run of runs) {
    if (!run.text) continue;
    const font = fontOf(fonts, run.family, run.bold, run.italic);
    const pieces = run.text.replace(/\t/g, "    ").split("\n");

    pieces.forEach((piece, pieceIndex) => {
      if (pieceIndex > 0) finish(true);
      if (!piece) return;

      const tokens = piece.match(/\s+|\S+/g) ?? [];
      for (const token of tokens) {
        if (/^\s+$/.test(token)) {
          if (current.segments.length === 0) continue;
          const width = measure(font, token, run.size);
          if (currentWidth + width > maxWidth) {
            finish(false);
            continue;
          }
          appendSegment(current, run, token);
          currentWidth += width;
          current.width = currentWidth;
          continue;
        }

        const tokenWidth = measure(font, token, run.size);
        if (tokenWidth <= maxWidth) {
          addToken(run, token, font);
          continue;
        }

        for (const char of token) {
          const charWidth = measure(font, char, run.size);
          if (currentWidth + charWidth > maxWidth && current.segments.length > 0) {
            finish(false);
          }
          appendSegment(current, run, char);
          currentWidth += charWidth;
          current.width = currentWidth;
          current.height = Math.max(current.height, run.size * 1.32);
        }
      }
    });
  }

  if (current.segments.length > 0 || currentWidth > 0 || lines.length === 0) {
    finish(false);
  }

  if (lines.length === 0) {
    lines.push({ segments: [], width: 0, height: baseSize * 1.32 });
  }
  return lines;
}

function newPage(state: RenderState): void {
  state.page = state.document.addPage([state.pageWidth, state.pageHeight]);
  state.y = state.pageHeight - state.margins.top;
}

function ensureSpace(state: RenderState, needed: number): void {
  if (state.y - needed < state.margins.bottom) newPage(state);
}

function baselineFor(top: number, lineHeight: number, size: number): number {
  return top - (lineHeight - size) / 2 - size * 0.8;
}

function drawLineSegments(
  state: RenderState,
  line: Line,
  x: number,
  top: number,
  lineHeight: number,
): void {
  let cursor = x;
  const baseline = baselineFor(top, lineHeight, line.height / 1.32);
  for (const segment of line.segments) {
    if (!segment.text) continue;
    const font = fontOf(
      state.fonts,
      segment.family,
      segment.bold,
      segment.italic,
    );
    const width = measure(font, segment.text, segment.size);
    const y = baseline;
    state.page.drawText(segment.text, {
      x: cursor,
      y,
      size: segment.size,
      font,
      color: segment.color,
    });
    if (segment.underline) {
      state.page.drawLine({
        start: { x: cursor, y: y - segment.size * 0.12 },
        end: { x: cursor + width, y: y - segment.size * 0.12 },
        thickness: 0.6,
        color: segment.color,
      });
    }
    if (segment.strike) {
      state.page.drawLine({
        start: { x: cursor, y: y + segment.size * 0.3 },
        end: { x: cursor + width, y: y + segment.size * 0.3 },
        thickness: 0.6,
        color: segment.color,
      });
    }
    cursor += width;
  }
}

function renderParagraph(state: RenderState, paragraph: DocxParagraph): void {
  const heading = paragraph.heading;
  const before = Math.max(paragraph.spaceBefore, heading > 0 ? 9 : 0);
  const after = Math.max(paragraph.spaceAfter, heading > 0 ? 5 : 3);
  const indent =
    paragraph.listLevel !== null ? 16 + paragraph.listLevel * 14 : 0;
  const available = Math.max(60, state.contentWidth - indent);

  const converted = paragraph.runs.map((run) =>
    toDrawRun(run, state.baseSize, heading),
  );
  state.replaced += converted.reduce((sum, item) => sum + item.replaced, 0);
  const lines = layoutRuns(
    converted.map((item) => item.draw),
    available,
    state.baseSize,
    state.fonts,
  );

  state.y -= before;

  lines.forEach((line, lineIndex) => {
    const lineHeight = Math.max(
      line.height,
      state.baseSize * 1.32,
    ) * (heading > 0 ? 1.12 : 1);

    ensureSpace(state, lineHeight + 2);

    const top = state.y;
    const offset =
      paragraph.align === "center"
        ? Math.max(0, (available - line.width) / 2)
        : paragraph.align === "right"
          ? Math.max(0, available - line.width)
          : 0;

    if (paragraph.listLevel !== null && lineIndex === 0) {
      const bulletFont = state.fonts.sans.regular;
      const bulletSize = Math.max(8, state.baseSize);
      state.page.drawText("•", {
        x: state.margins.left + paragraph.listLevel * 14,
        y: baselineFor(top, lineHeight, bulletSize),
        size: bulletSize,
        font: bulletFont,
        color: INK,
      });
    }

    drawLineSegments(
      state,
      line,
      state.margins.left + indent + offset,
      top,
      lineHeight,
    );
    state.y -= lineHeight;
  });

  state.y -= after;
}

function emptyTableCellRun(cell: DocxTableCell, bold: boolean, size: number): DocxRun {
  return {
    text: cell.text,
    bold,
    italic: false,
    underline: false,
    strike: false,
    color: null,
    size,
    family: null,
  };
}

type PreparedCell = {
  colSpan: number;
  width: number;
  lines: Line[];
};

type PreparedRow = {
  cells: PreparedCell[];
  height: number;
};

function renderTable(state: RenderState, table: DocxTable): void {
  if (table.rows.length === 0) return;

  let columnCount = 0;
  for (const row of table.rows) {
    columnCount = Math.max(
      columnCount,
      row.reduce((sum, cell) => sum + cell.colSpan, 0),
    );
  }
  if (columnCount === 0) return;

  const weights = Array.from({ length: columnCount }, () => 8);
  for (const row of table.rows) {
    let column = 0;
    for (const cell of row) {
      const weight = Math.min(42, Math.max(8, cell.text.length));
      for (let index = 0; index < cell.colSpan && column + index < columnCount; index += 1) {
        weights[column + index] = Math.max(
          weights[column + index],
          weight / cell.colSpan,
        );
      }
      column += cell.colSpan;
    }
  }
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  const widths = weights.map((weight) => (weight / totalWeight) * state.contentWidth);
  const cellSize = Math.max(7.5, state.baseSize - 1);

  const preparedRows: PreparedRow[] = table.rows.map((row, rowIndex) => {
    const isHeader = table.header && rowIndex === 0;
    const cells: PreparedCell[] = [];
    let column = 0;

    for (const cell of row) {
      const span = Math.min(cell.colSpan, columnCount - column);
      if (span <= 0) break;
      const width = widths
        .slice(column, column + span)
        .reduce((sum, value) => sum + value, 0);
      const maxTextWidth = Math.max(24, width - 8);

      const runs: DocxRun[] =
        cell.runs.length > 0 && !cell.text.includes("\n")
          ? cell.runs
          : [emptyTableCellRun(cell, cell.bold || isHeader, cellSize)];

      const converted = runs.map((run) => toDrawRun(run, cellSize, 0));
      state.replaced += converted.reduce((sum, item) => sum + item.replaced, 0);
      const drawRuns = converted.map((item) => ({
        ...item.draw,
        bold: isHeader ? true : item.draw.bold,
      }));
      const lines = layoutRuns(drawRuns, maxTextWidth, cellSize, state.fonts);

      cells.push({ colSpan: span, width, lines });
      column += span;
    }

    const height = Math.max(
      20,
      cells.reduce((max, cell) => {
        const contentHeight =
          cell.lines.reduce(
            (sum, line) => sum + Math.max(line.height, cellSize * 1.32),
            0,
          ) + 8;
        return Math.max(max, contentHeight);
      }, 0),
    );

    return { cells, height };
  });

  const drawRow = (prepared: PreparedRow, rowIndex: number) => {
    const isHeader = table.header && rowIndex === 0;
    const top = state.y;
    let x = state.margins.left;

    for (const cell of prepared.cells) {
      state.page.drawRectangle({
        x,
        y: top - prepared.height,
        width: cell.width,
        height: prepared.height,
        color: isHeader ? HEADER_FILL : rgb(1, 1, 1),
        borderColor: BORDER,
        borderWidth: 0.5,
      });

      let lineTop = top - 4;
      for (const line of cell.lines) {
        const lineHeight = Math.max(line.height, cellSize * 1.32);
        drawLineSegments(state, line, x + 4, lineTop, lineHeight);
        lineTop -= lineHeight;
      }
      x += cell.width;
    }

    state.y -= prepared.height;
  };

  ensureSpace(state, preparedRows[0].height + 14);
  state.y -= 4;

  preparedRows.forEach((row, rowIndex) => {
    if (state.y - row.height < state.margins.bottom) {
      newPage(state);
      if (table.header && rowIndex > 0) {
        drawRow(preparedRows[0], 0);
      }
    }
    drawRow(row, rowIndex);
  });

  state.y -= 10;
}

function pageSettings(
  document: DocxDocument,
  paper: DocxPaper,
): Pick<RenderState, "pageWidth" | "pageHeight" | "margins"> {
  if (paper === "auto") {
    const width = document.pageWidth / 20;
    const height = document.pageHeight / 20;
    if (
      Number.isFinite(width) &&
      Number.isFinite(height) &&
      width >= 200 &&
      height >= 200 &&
      width <= 2600 &&
      height <= 2600
    ) {
      const limit = Math.min(width, height) * 0.22;
      const clamp = (value: number) =>
        Math.min(Math.max(value / 20, 24), limit);
      return {
        pageWidth: width,
        pageHeight: height,
        margins: {
          top: clamp(document.margins.top),
          right: clamp(document.margins.right),
          bottom: clamp(document.margins.bottom),
          left: clamp(document.margins.left),
        },
      };
    }
  }

  const size = PAPER_SIZES[paper === "auto" ? "a4" : paper];
  return {
    pageWidth: size.width,
    pageHeight: size.height,
    margins: { top: 56, right: 56, bottom: 56, left: 56 },
  };
}

export async function docxToPdf(
  file: Blob,
  options: DocxToPdfOptions,
  onProgress: ProgressFn,
): Promise<DocxToPdfResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    onProgress({ value: 4, label: tPick("Membaca dokumen Word...", "Reading the Word document...") });

    const documentData = await parseDocx(file);
    ensureNotAborted(signal);

    onProgress({
      value: 12,
      label: tPick(
        `${documentData.paragraphs} paragraf dan ${documentData.tables} tabel ditemukan.`,
        `${documentData.paragraphs} paragraphs and ${documentData.tables} tables found.`,
      ),
    });

    const pdf = await PDFDocument.create();
    const fonts: Fonts = {
      sans: {
        regular: await pdf.embedFont(StandardFonts.Helvetica),
        bold: await pdf.embedFont(StandardFonts.HelveticaBold),
        italic: await pdf.embedFont(StandardFonts.HelveticaOblique),
        boldItalic: await pdf.embedFont(StandardFonts.HelveticaBoldOblique),
      },
      serif: {
        regular: await pdf.embedFont(StandardFonts.TimesRoman),
        bold: await pdf.embedFont(StandardFonts.TimesRomanBold),
        italic: await pdf.embedFont(StandardFonts.TimesRomanItalic),
        boldItalic: await pdf.embedFont(StandardFonts.TimesRomanBoldItalic),
      },
      mono: {
        regular: await pdf.embedFont(StandardFonts.Courier),
        bold: await pdf.embedFont(StandardFonts.CourierBold),
        italic: await pdf.embedFont(StandardFonts.CourierOblique),
        boldItalic: await pdf.embedFont(StandardFonts.CourierBoldOblique),
      },
    };

    const settings = pageSettings(documentData, options.paper);
    const baseSize = Math.min(14, Math.max(8, 10.5 * (options.fontScale ?? 1)));
    const firstPage = pdf.addPage([settings.pageWidth, settings.pageHeight]);

    const state: RenderState = {
      document: pdf,
      page: firstPage,
      y: settings.pageHeight - settings.margins.top,
      pageWidth: settings.pageWidth,
      pageHeight: settings.pageHeight,
      margins: settings.margins,
      contentWidth:
        settings.pageWidth - settings.margins.left - settings.margins.right,
      baseSize,
      fonts,
      replaced: 0,
    };

    const totalBlocks = documentData.blocks.length;
    for (let index = 0; index < totalBlocks; index += 1) {
      ensureNotAborted(signal);
      const block: DocxBlock = documentData.blocks[index];

      if (block.type === "pageBreak") {
        if (state.y < state.pageHeight - state.margins.top - 1) newPage(state);
      } else if (block.type === "paragraph") {
        renderParagraph(state, block.paragraph);
      } else {
        renderTable(state, block.table);
      }

      onProgress({
        value: 12 + ((index + 1) / totalBlocks) * 76,
        label: tPick(
          `Menyusun isi dokumen (${index + 1}/${totalBlocks})...`,
          `Laying out the document (${index + 1}/${totalBlocks})...`,
        ),
      });
    }

    if (options.pageNumbers) {
      const pages = pdf.getPages();
      const font = fonts.sans.regular;
      pages.forEach((page, index) => {
        const label = `${index + 1} / ${pages.length}`;
        const width = font.widthOfTextAtSize(label, 8);
        page.drawText(label, {
          x: (settings.pageWidth - width) / 2,
          y: Math.max(12, state.margins.bottom * 0.35),
          size: 8,
          font,
          color: MUTED,
        });
      });
    }

    pdf.setProducer("Utilo");
    pdf.setCreator("Utilo");
    pdf.setTitle("");
    pdf.setAuthor("");
    pdf.setSubject("");
    pdf.setKeywords([]);

    ensureNotAborted(signal);
    onProgress({ value: 94, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    const bytes = await pdf.save({ useObjectStreams: true });
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages: pdf.getPageCount(),
      paragraphs: documentData.paragraphs,
      tables: documentData.tables,
      imagesSkipped: documentData.images,
      replacedCharacters: state.replaced,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    if (error instanceof AppError) throw error;
    throw error;
  }
}

export async function extractDocxPages(
  file: Blob,
  options: DocxToPdfOptions,
  pages: number[],
  onProgress: ProgressFn,
): Promise<DocxToPdfResult & { selectedPages: number[] }> {
  if (pages.length === 0) {
    throw new AppError(
      "UTI-020",
      tPick(
        "Pilih minimal satu halaman.",
        "Select at least one page.",
      ),
    );
  }

  const converted = await docxToPdf(
    file,
    { ...options, pageNumbers: false },
    (event) =>
      onProgress({
        value: event.value * 0.82,
        label: event.label,
      }),
  );

  const { signal } = options;
  ensureNotAborted(signal);
  onProgress({ value: 84, label: tPick("Mengambil halaman...", "Extracting pages...") });

  const source = await PDFDocument.load(await converted.blob.arrayBuffer());
  const output = await PDFDocument.create();
  const valid = pages.filter(
    (page) => Number.isInteger(page) && page >= 1 && page <= source.getPageCount(),
  );
  if (valid.length === 0) {
    throw new AppError(
      "UTI-020",
      tPick(
        `Rentang halaman di luar jangkauan. Dokumen memiliki ${source.getPageCount()} halaman.`,
        `The page range is out of bounds. The document has ${source.getPageCount()} pages.`,
      ),
    );
  }

  const copied = await output.copyPages(
    source,
    valid.map((page) => page - 1),
  );
  copied.forEach((page) => output.addPage(page));

  output.setProducer("Utilo");
  output.setCreator("Utilo");
  output.setTitle("");
  output.setAuthor("");
  output.setSubject("");
  output.setKeywords([]);

  onProgress({ value: 96, label: tPick("Menyiapkan PDF...", "Building PDF...") });
  const bytes = await output.save({ useObjectStreams: true });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  onProgress({ value: 100, label: tPick("Selesai", "Done") });

  return {
    ...converted,
    blob: new Blob([copy], { type: "application/pdf" }),
    pages: output.getPageCount(),
    selectedPages: valid,
  };
}

export type DocxParagraphInfo = DocxParagraph;
