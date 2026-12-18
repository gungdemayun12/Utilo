import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import type { ProgressFn } from "../types";
import {
  NS,
  attribute,
  childElements,
  elements,
  firstChild,
  openOfficeZip,
  readZipXml,
  valueOf,
} from "./ooxml";

export type DocxAlign = "left" | "center" | "right" | "justify";

export type DocxRun = {
  text: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: string | null;
  size: number | null;
  family: string | null;
};

export type DocxParagraph = {
  runs: DocxRun[];
  style: string;
  heading: number;
  align: DocxAlign;
  listLevel: number | null;
  spaceBefore: number;
  spaceAfter: number;
};

export type DocxTableCell = {
  text: string;
  runs: DocxRun[];
  colSpan: number;
  bold: boolean;
};

export type DocxTable = {
  rows: DocxTableCell[][];
  header: boolean;
};

export type DocxBlock =
  | { type: "paragraph"; paragraph: DocxParagraph }
  | { type: "table"; table: DocxTable }
  | { type: "pageBreak" };

export type DocxDocument = {
  blocks: DocxBlock[];
  pageWidth: number;
  pageHeight: number;
  margins: { top: number; right: number; bottom: number; left: number };
  paragraphs: number;
  tables: number;
  images: number;
};

const PAGE_BREAK = "\f";

const DEFAULT_PAGE = { width: 11906, height: 16838 };
const DEFAULT_MARGIN = { top: 1440, right: 1440, bottom: 1440, left: 1440 };

function toggleOn(parent: Element | null, name: string): boolean {
  const element = firstChild(parent, NS.w, name);
  if (!element) return false;
  const value = valueOf(element);
  return value === null || !/^(0|false|off|none)$/i.test(value);
}

function styleValue(parent: Element | null, name: string): string | null {
  return valueOf(firstChild(parent, NS.w, name));
}

function isDeletedRun(element: Element): boolean {
  let current: Element | null = element.parentElement;
  while (current) {
    if (
      current.namespaceURI === NS.w &&
      (current.localName === "del" || current.localName === "moveFrom")
    ) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function runStyle(run: Element): Omit<DocxRun, "text"> {
  const properties = firstChild(run, NS.w, "rPr");
  const colorElement = firstChild(properties, NS.w, "color");
  const color = attribute(colorElement, "val");
  const sizeValue = styleValue(properties, "sz");
  const size = sizeValue ? Number(sizeValue) / 2 : null;
  const fonts = firstChild(properties, NS.w, "rFonts");

  return {
    bold: toggleOn(properties, "b"),
    italic: toggleOn(properties, "i"),
    underline: toggleOn(properties, "u"),
    strike: toggleOn(properties, "strike"),
    color: color && /^[0-9a-f]{6}$/i.test(color) ? color : null,
    size: Number.isFinite(size) && size && size > 0 ? size : null,
    family: attribute(fonts, "ascii") ?? attribute(fonts, "hAnsi"),
  };
}

function parseRun(run: Element): DocxRun[] {
  if (isDeletedRun(run)) return [];
  const base = runStyle(run);
  const output: DocxRun[] = [];

  for (const child of Array.from(run.children)) {
    if (child.namespaceURI !== NS.w) continue;

    switch (child.localName) {
      case "t":
        output.push({ ...base, text: child.textContent ?? "" });
        break;
      case "tab":
        output.push({ ...base, text: "\t" });
        break;
      case "br":
      case "cr": {
        const type = attribute(child, "type");
        output.push({ ...base, text: type === "page" ? PAGE_BREAK : "\n" });
        break;
      }
      case "noBreakHyphen":
        output.push({ ...base, text: "-" });
        break;
      case "softHyphen":
        output.push({ ...base, text: "" });
        break;
      default:
        break;
    }
  }

  return output;
}

function parseParagraphRuns(paragraph: Element): DocxRun[] {
  return elements(paragraph, NS.w, "r").flatMap(parseRun);
}

function headingLevel(style: string, outline: string | null): number {
  const normalized = style.toLowerCase().replace(/\s+/g, "");
  if (normalized === "title") return 1;
  if (normalized === "subtitle") return 2;
  const heading = /^heading(\d)$/.exec(normalized);
  if (heading) return Number(heading[1]);

  if (outline !== null) {
    const level = Number(outline);
    if (Number.isFinite(level)) return Math.min(6, Math.max(1, level + 1));
  }
  return 0;
}

function parseParagraphBase(paragraph: Element): Omit<DocxParagraph, "runs"> {
  const properties = firstChild(paragraph, NS.w, "pPr");
  const style = styleValue(properties, "pStyle") ?? "";
  const outline = styleValue(properties, "outlineLvl");
  const alignValue = styleValue(properties, "jc");
  const spacing = firstChild(properties, NS.w, "spacing");
  const numbering = firstChild(properties, NS.w, "numPr");
  const level = numbering ? styleValue(numbering, "ilvl") : null;

  const align: DocxAlign =
    alignValue === "center"
      ? "center"
      : alignValue === "right" || alignValue === "end"
        ? "right"
        : alignValue === "both" || alignValue === "distribute"
          ? "justify"
          : "left";

  const before = Number(attribute(spacing, "before") ?? 0);
  const after = Number(attribute(spacing, "after") ?? 0);

  return {
    style,
    heading: headingLevel(style, outline),
    align,
    listLevel: numbering ? Math.max(0, Number(level ?? 0) || 0) : null,
    spaceBefore: Number.isFinite(before) ? before / 20 : 0,
    spaceAfter: Number.isFinite(after) ? after / 20 : 0,
  };
}

function paragraphFromRuns(
  base: Omit<DocxParagraph, "runs">,
  runs: DocxRun[],
): DocxParagraph {
  return { ...base, runs };
}

function splitRunsOnPageBreak(runs: DocxRun[]): DocxRun[][] {
  const chunks: DocxRun[][] = [[]];
  for (const run of runs) {
    if (!run.text.includes(PAGE_BREAK)) {
      chunks[chunks.length - 1].push(run);
      continue;
    }

    const parts = run.text.split(PAGE_BREAK);
    parts.forEach((part, index) => {
      if (part.length > 0) {
        chunks[chunks.length - 1].push({ ...run, text: part });
      }
      if (index < parts.length - 1) chunks.push([]);
    });
  }
  return chunks;
}

function parseParagraphBlocks(paragraph: Element): DocxBlock[] {
  const base = parseParagraphBase(paragraph);
  const runs = parseParagraphRuns(paragraph);
  const chunks = splitRunsOnPageBreak(runs);
  const blocks: DocxBlock[] = [];

  chunks.forEach((chunk, index) => {
    if (index > 0) blocks.push({ type: "pageBreak" });
    blocks.push({
      type: "paragraph",
      paragraph: paragraphFromRuns(base, chunk),
    });
  });

  return blocks;
}

function parseTableCell(cell: Element): DocxTableCell {
  const paragraphs = childElements(cell, NS.w, "p");
  const runs = paragraphs.flatMap(parseParagraphRuns);
  const text = paragraphs
    .map((paragraph) =>
      parseParagraphRuns(paragraph)
        .map((run) => run.text)
        .join(""),
    )
    .join("\n")
    .trim();
  const properties = firstChild(cell, NS.w, "tcPr");
  const span = Number(styleValue(properties, "gridSpan") ?? 1);

  return {
    text,
    runs:
      runs.length > 0
        ? runs
        : [{ ...emptyRun(), text }],
    colSpan: Number.isFinite(span) && span > 1 ? span : 1,
    bold: runs.length > 0 && runs.every((run) => run.bold),
  };
}

function emptyRun(): DocxRun {
  return {
    text: "",
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    color: null,
    size: null,
    family: null,
  };
}

function parseTable(table: Element): DocxTable {
  const rows = childElements(table, NS.w, "tr").map((row) => {
    return childElements(row, NS.w, "tc").map(parseTableCell);
  });

  const firstRow = childElements(table, NS.w, "tr")[0] ?? null;
  const rowProperties = firstChild(firstRow, NS.w, "trPr");
  const header =
    toggleOn(rowProperties, "tblHeader") ||
    (rows[0]?.length > 0 && rows[0].every((cell) => cell.bold));

  return { rows, header };
}

function parseSection(
  body: Element,
): Pick<DocxDocument, "pageWidth" | "pageHeight" | "margins"> {
  const sections = elements(body, NS.w, "sectPr");
  const section =
    sections.length > 0 ? sections[sections.length - 1] : null;
  const pageSize = firstChild(section, NS.w, "pgSz");
  const pageMargin = firstChild(section, NS.w, "pgMar");

  const width = Number(attribute(pageSize, "w") ?? DEFAULT_PAGE.width);
  const height = Number(attribute(pageSize, "h") ?? DEFAULT_PAGE.height);

  const marginValue = (name: string, fallback: number): number => {
    const value = Number(attribute(pageMargin, name) ?? fallback);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };

  return {
    pageWidth:
      Number.isFinite(width) && width > 1000 ? width : DEFAULT_PAGE.width,
    pageHeight:
      Number.isFinite(height) && height > 1000 ? height : DEFAULT_PAGE.height,
    margins: {
      top: marginValue("top", DEFAULT_MARGIN.top),
      right: marginValue("right", DEFAULT_MARGIN.right),
      bottom: marginValue("bottom", DEFAULT_MARGIN.bottom),
      left: marginValue("left", DEFAULT_MARGIN.left),
    },
  };
}

export async function parseDocx(file: Blob): Promise<DocxDocument> {
  const zip = await openOfficeZip(file);
  const documentXml = await readZipXml(zip, "word/document.xml");

  if (!documentXml) {
    throw new AppError(
      "UTI-014",
      tPick(
        "File ini tidak memiliki isi Word yang bisa dibaca. Simpan ulang sebagai DOCX.",
        "This file has no readable Word content. Re-save it as DOCX.",
      ),
    );
  }

  const body = firstChild(documentXml.documentElement, NS.w, "body");
  if (!body) {
    throw new AppError("UTI-014");
  }

  const blocks: DocxBlock[] = [];
  let paragraphs = 0;
  let tables = 0;

  for (const child of Array.from(body.children)) {
    if (child.namespaceURI !== NS.w) continue;

    if (child.localName === "p") {
      const properties = firstChild(child, NS.w, "pPr");
      const pageBreakBefore = toggleOn(properties, "pageBreakBefore");
      const paragraphBlocks = parseParagraphBlocks(child);
      if (pageBreakBefore && blocks.length > 0) {
        blocks.push({ type: "pageBreak" });
      }
      for (const block of paragraphBlocks) {
        if (block.type === "paragraph") paragraphs += 1;
        blocks.push(block);
      }
    } else if (child.localName === "tbl") {
      blocks.push({ type: "table", table: parseTable(child) });
      tables += 1;
    }
  }

  if (blocks.length === 0) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Dokumen Word ini tidak berisi teks yang bisa diubah.",
        "This Word document has no text that can be converted.",
      ),
    );
  }

  const drawingCount = elements(documentXml, NS.w, "drawing").length;
  const mediaFiles = zip.file(/^word\/media\//).length;

  return {
    blocks,
    ...parseSection(body),
    paragraphs,
    tables,
    images: Math.max(drawingCount, mediaFiles),
  };
}

export function docxToText(document: DocxDocument): string {
  const lines: string[] = [];

  for (const block of document.blocks) {
    if (block.type === "pageBreak") {
      lines.push("");
      continue;
    }

    if (block.type === "paragraph") {
      const paragraph = block.paragraph;
      const text = paragraph.runs.map((run) => run.text).join("");
      const indent =
        paragraph.listLevel !== null ? "  ".repeat(paragraph.listLevel) : "";
      const bullet = paragraph.listLevel !== null ? "- " : "";
      lines.push(`${indent}${bullet}${text.replace(/\t/g, "    ")}`);
      continue;
    }

    for (const row of block.table.rows) {
      lines.push(
        row
          .map((cell) => cell.text.replace(/\s*\n\s*/g, " "))
          .join("\t"),
      );
    }
  }

  return lines
    .join("\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

export type DocxTextResult = {
  text: string;
  paragraphs: number;
  tables: number;
  characters: number;
};

export async function docxToTextFile(
  file: Blob,
  onProgress: ProgressFn,
): Promise<DocxTextResult> {
  onProgress({
    value: 10,
    label: tPick("Membaca dokumen Word...", "Reading the Word document..."),
  });
  const document = await parseDocx(file);
  onProgress({
    value: 70,
    label: tPick("Menyusun teks...", "Building text..."),
  });
  const text = docxToText(document);
  if (!text) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Dokumen ini tidak berisi teks yang bisa diambil.",
        "This document has no text to extract.",
      ),
    );
  }
  onProgress({ value: 100, label: tPick("Selesai", "Done") });
  return {
    text,
    paragraphs: document.paragraphs,
    tables: document.tables,
    characters: text.length,
  };
}
