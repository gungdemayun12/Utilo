import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { PAPER_SIZES } from "../image/toPdf";
import { wrapText } from "../pdf/textToPdf";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { parseXlsx, type XlsxSheet } from "./xlsx";

export type XlsxPdfPaper = "a4" | "f4" | "letter";
export type XlsxPdfOrientation = "auto" | "portrait" | "landscape";
export type XlsxPdfScale = "fit" | "readable";

export type XlsxToPdfOptions = {
  paper: XlsxPdfPaper;
  orientation: XlsxPdfOrientation;
  scale: XlsxPdfScale;
  sheetIndex: number | "all";
  pageNumbers: boolean;
  signal?: AbortSignal;
};

export type XlsxToPdfResult = {
  blob: Blob;
  pages: number;
  sheets: number;
  rows: number;
  columns: number;
  replacedCharacters: number;
};

const INK = rgb(0.11, 0.106, 0.094);
const MUTED = rgb(0.42, 0.4, 0.37);
const GRID = rgb(0.78, 0.75, 0.7);
const HEADER_FILL = rgb(0.93, 0.92, 0.89);
const ZEBRA_FILL = rgb(0.985, 0.98, 0.97);
const MARGIN = 34;
const CELL_PAD = 4;
const FOOTER_HEIGHT = 18;
const LINE_FACTOR = 1.28;
const MAX_ROW_LINES = 24;
const MAX_NATURAL_COLUMN = 220;

type ColumnGroup = {
  columns: number[];
  widths: number[];
};

function cleanCell(value: string): string {
  return value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
}

function naturalWidths(
  sheet: XlsxSheet,
  font: PDFFont,
  fontSize: number,
  columns: number,
): number[] {
  const widths: number[] = [];
  for (let column = 0; column < columns; column += 1) {
    let widest = font.widthOfTextAtSize("0000", fontSize);
    for (let row = 0; row < Math.min(sheet.rows.length, 200); row += 1) {
      const value = cleanCell(sheet.rows[row]?.[column] ?? "");
      if (!value) continue;
      const sample = value.length > 80 ? value.slice(0, 80) : value;
      const measured = font.widthOfTextAtSize(sample, fontSize);
      if (measured > widest) widest = measured;
    }
    widths.push(
      Math.min(MAX_NATURAL_COLUMN, Math.max(28, widest + CELL_PAD * 2)),
    );
  }
  return widths;
}

function fitGroup(
  columns: number,
  natural: number[],
  contentWidth: number,
): ColumnGroup {
  const total = natural.reduce((sum, width) => sum + width, 0) || 1;
  const minimum = Math.min(18, contentWidth / Math.max(1, columns));
  let widths = natural.map((width) => (width / total) * contentWidth);
  // Keep very narrow columns usable before giving the remainder back.
  widths = widths.map((width) => Math.max(minimum, width));
  const adjusted = widths.reduce((sum, width) => sum + width, 0);
  if (adjusted > contentWidth) {
    const ratio = contentWidth / adjusted;
    widths = widths.map((width) => width * ratio);
  }
  return {
    columns: Array.from({ length: columns }, (_, index) => index),
    widths,
  };
}

function readableGroups(
  columns: number,
  natural: number[],
  contentWidth: number,
): ColumnGroup[] {
  const groups: ColumnGroup[] = [];
  let currentColumns: number[] = [];
  let currentWidths: number[] = [];
  let used = 0;

  for (let column = 0; column < columns; column += 1) {
    const rawWidth = natural[column] ?? 60;
    const width = Math.min(rawWidth, contentWidth);
    if (currentColumns.length > 0 && used + width > contentWidth) {
      groups.push({ columns: currentColumns, widths: currentWidths });
      currentColumns = [];
      currentWidths = [];
      used = 0;
    }
    currentColumns.push(column);
    currentWidths.push(width);
    used += width;
  }

  if (currentColumns.length > 0) {
    groups.push({ columns: currentColumns, widths: currentWidths });
  }
  return groups;
}

function pickOrientation(
  option: XlsxPdfOrientation,
  paper: { width: number; height: number },
  sumNatural: number,
): "portrait" | "landscape" {
  if (option !== "auto") return option;
  const portraitContent = paper.width - MARGIN * 2;
  const landscapeContent = paper.height - MARGIN * 2;
  if (sumNatural > portraitContent * 0.92 && landscapeContent > portraitContent) {
    return "landscape";
  }
  return "portrait";
}

function groupRows(
  sheet: XlsxSheet,
  group: ColumnGroup,
  headerFont: PDFFont,
  bodyFont: PDFFont,
  fontSize: number,
): {
  header: { lines: string[][]; height: number } | null;
  rows: { lines: string[][]; height: number }[];
  replaced: number;
} {
  const lineHeight = fontSize * LINE_FACTOR;
  let replaced = 0;

  const prepareRow = (row: string[], bold: boolean) => {
    const font = bold ? headerFont : bodyFont;
    const cellLines: string[][] = [];
    let maxLines = 1;
    for (let index = 0; index < group.columns.length; index += 1) {
      const column = group.columns[index]!;
      const width = group.widths[index]!;
      const raw = cleanCell(row[column] ?? "");
      const available = Math.max(8, width - CELL_PAD * 2);
      if (!raw) {
        cellLines.push([""]);
        continue;
      }
      const wrapped = wrapText(raw, font, fontSize, available);
      replaced += wrapped.replaced;
      const lines = wrapped.lines.slice(0, MAX_ROW_LINES);
      if (lines.length === 0) lines.push("");
      cellLines.push(lines);
      if (lines.length > maxLines) maxLines = lines.length;
    }
    return {
      lines: cellLines,
      height: maxLines * lineHeight + CELL_PAD * 2,
    };
  };

  const firstRow = sheet.rows[0] ?? [];
  const hasHeader = sheet.rows.length > 0;
  const header = hasHeader ? prepareRow(firstRow, true) : null;
  const rows = sheet.rows.slice(1).map((row) => prepareRow(row, false));

  return { header, rows, replaced };
}

function drawRow(
  page: PDFPage,
  x: number,
  yTop: number,
  widths: number[],
  row: { lines: string[][]; height: number },
  font: PDFFont,
  fontSize: number,
  header: boolean,
  zebra: boolean,
): void {
  const lineHeight = fontSize * LINE_FACTOR;
  if (header) {
    page.drawRectangle({
      x,
      y: yTop - row.height,
      width: widths.reduce((sum, width) => sum + width, 0),
      height: row.height,
      color: HEADER_FILL,
    });
  } else if (zebra) {
    page.drawRectangle({
      x,
      y: yTop - row.height,
      width: widths.reduce((sum, width) => sum + width, 0),
      height: row.height,
      color: ZEBRA_FILL,
    });
  }

  let cursorX = x;
  for (let index = 0; index < widths.length; index += 1) {
    const width = widths[index]!;
    const lines = row.lines[index] ?? [""];
    page.drawRectangle({
      x: cursorX,
      y: yTop - row.height,
      width,
      height: row.height,
      borderColor: GRID,
      borderWidth: 0.5,
    });
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
      const line = lines[lineIndex]!;
      if (!line) continue;
      const baseline =
        yTop - CELL_PAD - fontSize - lineIndex * lineHeight + fontSize * 0.16;
      page.drawText(line, {
        x: cursorX + CELL_PAD,
        y: baseline,
        size: fontSize,
        font,
        color: INK,
      });
    }
    cursorX += width;
  }
}

async function buildPdf(
  sheets: XlsxSheet[],
  options: XlsxToPdfOptions,
  onProgress: ProgressFn,
): Promise<XlsxToPdfResult> {
  const document = await PDFDocument.create();
  const bodyFont = await document.embedFont(StandardFonts.Helvetica);
  const boldFont = await document.embedFont(StandardFonts.HelveticaBold);
  const paper = PAPER_SIZES[options.paper];
  const fontSize = options.scale === "fit" ? options.orientation === "auto" ? 7.6 : 7.8 : 8.4;
  let replacedCharacters = 0;
  let totalPages = 0;
  let totalRows = 0;
  let totalColumns = 0;
  let workDone = 0;
  const totalWork = Math.max(
    1,
    sheets.reduce((sum, sheet) => sum + Math.max(1, sheet.rows.length), 0),
  );

  for (let sheetIndex = 0; sheetIndex < sheets.length; sheetIndex += 1) {
    ensureNotAborted(options.signal);
    const sheet = sheets[sheetIndex]!;
    const columns = Math.max(
      sheet.columns,
      sheet.rows.reduce((max, row) => Math.max(max, row.length), 0),
    );
    if (columns === 0) continue;
    totalRows += sheet.rows.length;
    totalColumns = Math.max(totalColumns, columns);

    const natural = naturalWidths(sheet, bodyFont, 8, columns);
    const sumNatural = natural.reduce((sum, width) => sum + width, 0);
    const orientation = pickOrientation(options.orientation, paper, sumNatural);
    const pageWidth = orientation === "landscape" ? paper.height : paper.width;
    const pageHeight = orientation === "landscape" ? paper.width : paper.height;
    const contentWidth = pageWidth - MARGIN * 2;

    const groups =
      options.scale === "fit"
        ? [fitGroup(columns, natural, contentWidth)]
        : readableGroups(columns, natural, contentWidth);

    onProgress({
      value: Math.min(88, 6 + (workDone / totalWork) * 82),
      label: tPick(
        `Menyiapkan sheet ${sheetIndex + 1} dari ${sheets.length}`,
        `Preparing sheet ${sheetIndex + 1} of ${sheets.length}`,
      ),
    });

    for (const group of groups) {
      ensureNotAborted(options.signal);
      const prepared = groupRows(
        sheet,
        group,
        boldFont,
        bodyFont,
        fontSize,
      );
      replacedCharacters += prepared.replaced;
      const groupWidth = group.widths.reduce((sum, width) => sum + width, 0);
      const startX = MARGIN + Math.max(0, (contentWidth - groupWidth) / 2);

      let page: PDFPage | null = null;
      let y = MARGIN;
      let rowIndex = 0;
      let pageStartOnSheet = true;

      const startPage = () => {
        page = document.addPage([pageWidth, pageHeight]);
        totalPages += 1;
        pageStartOnSheet = totalPages === 1 || pageStartOnSheet;
        y = pageHeight - MARGIN;
        if (pageStartOnSheet && sheets.length >= 1) {
          const title = sheet.name || "Sheet";
          const sanitized = wrapText(title, boldFont, 11, contentWidth).lines[0] ?? "";
          page.drawText(sanitized, {
            x: MARGIN,
            y: y - 11,
            size: 11,
            font: boldFont,
            color: MUTED,
          });
          y -= 20;
        }
        if (prepared.header) {
          drawRow(
            page,
            startX,
            y,
            group.widths,
            prepared.header,
            boldFont,
            fontSize,
            true,
            false,
          );
          y -= prepared.header.height;
        }
      };

      startPage();

      for (const row of prepared.rows) {
        ensureNotAborted(options.signal);
        if (!page) break;
        if (y - row.height < MARGIN + FOOTER_HEIGHT) {
          page = document.addPage([pageWidth, pageHeight]);
          totalPages += 1;
          pageStartOnSheet = false;
          y = pageHeight - MARGIN;
          if (prepared.header) {
            drawRow(
              page,
              startX,
              y,
              group.widths,
              prepared.header,
              boldFont,
              fontSize,
              true,
              false,
            );
            y -= prepared.header.height;
          }
        }
        drawRow(
          page!,
          startX,
          y,
          group.widths,
          row,
          bodyFont,
          fontSize,
          false,
          rowIndex % 2 === 1,
        );
        y -= row.height;
        rowIndex += 1;
        workDone += 1;
        if (rowIndex % 12 === 0) {
          onProgress({
            value: Math.min(88, 6 + (workDone / totalWork) * 82),
            label: tPick(
              `Menulis halaman ${totalPages}`,
              `Writing page ${totalPages}`,
            ),
          });
        }
      }

      // Count header-only sheet as work so progress reaches the end.
      if (prepared.rows.length === 0) workDone += 1;
      workDone = Math.max(
        workDone,
        sheets
          .slice(0, sheetIndex)
          .reduce((sum, item) => sum + Math.max(1, item.rows.length), 0) +
          Math.max(1, sheet.rows.length),
      );
    }
  }

  if (totalPages === 0) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Workbook ini tidak berisi data.",
        "This workbook contains no data.",
      ),
    );
  }

  if (options.pageNumbers) {
    const pages = document.getPages();
    for (let index = 0; index < pages.length; index += 1) {
      const page = pages[index]!;
      const label = `${index + 1} / ${pages.length}`;
      const width = bodyFont.widthOfTextAtSize(label, 8);
      page.drawText(label, {
        x: (page.getWidth() - width) / 2,
        y: 16,
        size: 8,
        font: bodyFont,
        color: MUTED,
      });
    }
  }

  document.setProducer("Utilo");
  document.setCreator("Utilo");
  document.setAuthor("");
  document.setSubject("");
  document.setKeywords([]);

  onProgress({
    value: 94,
    label: tPick("Menyiapkan PDF...", "Building PDF..."),
  });
  const bytes = await document.save({ useObjectStreams: true });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);

  onProgress({ value: 100, label: tPick("Selesai", "Done") });
  return {
    blob: new Blob([copy], { type: "application/pdf" }),
    pages: totalPages,
    sheets: sheets.length,
    rows: totalRows,
    columns: totalColumns,
    replacedCharacters,
  };
}

export async function xlsxToPdf(
  file: Blob,
  options: XlsxToPdfOptions,
  onProgress: ProgressFn,
): Promise<XlsxToPdfResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    onProgress({
      value: 3,
      label: tPick("Membuka workbook...", "Opening the workbook..."),
    });
    const workbook = await parseXlsx(file, (event) =>
      onProgress({
        value: 3 + event.value * 0.2,
        label: event.label,
      }),
    );
    ensureNotAborted(signal);

    let selected: XlsxSheet[];
    if (options.sheetIndex === "all") {
      selected = workbook.sheets.filter((sheet) => sheet.rows.length > 0);
      if (selected.length === 0) {
        throw new AppError(
          "UTI-019",
          tPick(
            "Workbook ini tidak berisi data.",
            "This workbook contains no data.",
          ),
        );
      }
    } else {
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
      selected = [sheet];
    }

    return await buildPdf(selected, options, onProgress);
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
