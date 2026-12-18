import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { sanitizeForWinAnsi, wrapText } from "../pdf/textToPdf";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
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

export type PptxSlide = {
  number: number;
  title: string;
  bullets: string[];
  paragraphs: string[];
};

export type PptxDocument = {
  slides: PptxSlide[];
  widthPt: number;
  heightPt: number;
  shapes: number;
};

export type PptxToPdfResult = {
  blob: Blob;
  slides: number;
  shapes: number;
  replacedCharacters: number;
};

const DEFAULT_SLIDE_WIDTH = 960;
const DEFAULT_SLIDE_HEIGHT = 540;

const INK = rgb(0.11, 0.106, 0.094);
const MUTED = rgb(0.46, 0.44, 0.4);
const ACCENT = rgb(0.72, 0.35, 0.16);
const RULE = rgb(0.84, 0.81, 0.76);

function paragraphText(paragraph: Element): string {
  let text = "";
  for (const child of Array.from(paragraph.children)) {
    if (child.namespaceURI !== NS.a) continue;
    if (child.localName === "r" || child.localName === "fld") {
      for (const t of Array.from(child.children)) {
        if (t.namespaceURI === NS.a && t.localName === "t") {
          text += t.textContent ?? "";
        }
      }
    } else if (child.localName === "br") {
      text += "\n";
    }
  }
  return text;
}

function bodyParagraphs(textBody: Element | null): string[] {
  if (!textBody) return [];
  const output: string[] = [];
  for (const paragraph of Array.from(textBody.children)) {
    if (
      paragraph.namespaceURI !== NS.a ||
      (paragraph.localName !== "p" && paragraph.localName !== "fld")
    ) {
      continue;
    }
    const value = paragraphText(paragraph).replace(/\s+/g, " ").trim();
    output.push(value);
  }
  return output;
}

function shapeParagraphs(shape: Element): {
  placeholder: string | null;
  paragraphs: string[];
} {
  const properties = firstChild(shape, NS.p, "nvSpPr") ?? firstChild(shape, NS.p, "nvPicPr");
  const nonVisual = properties ? firstChild(properties, NS.p, "nvPr") : null;
  const placeholder = nonVisual ? firstChild(nonVisual, NS.p, "ph") : null;
  const type = placeholder ? attribute(placeholder, "type") ?? "body" : null;
  const textBody = firstChild(shape, NS.p, "txBody");
  return { placeholder: type, paragraphs: bodyParagraphs(textBody) };
}

function tableParagraphs(frame: Element): string[] {
  const table = firstChild(frame, NS.a, "tbl") ?? firstChild(frame, NS.a, "graphicData");
  const tables = table ? elements(table, NS.a, "tbl") : [];
  const output: string[] = [];
  for (const current of tables) {
    for (const row of Array.from(current.children)) {
      if (row.namespaceURI !== NS.a || row.localName !== "tr") continue;
      const cells: string[] = [];
      for (const cell of Array.from(row.children)) {
        if (cell.namespaceURI !== NS.a || cell.localName !== "tc") continue;
        const cellText = Array.from(cell.children)
          .filter(
            (child): child is Element =>
              child.namespaceURI === NS.a && child.localName === "txBody",
          )
          .flatMap((body) => bodyParagraphs(body))
          .filter((value) => value.length > 0)
          .join(" ");
        if (cellText) cells.push(cellText);
      }
      const line = cells.join(" | ").trim();
      if (line) output.push(line);
    }
  }
  return output;
}

function parseSlide(
  slideXml: Document,
  number: number,
): { slide: PptxSlide; shapes: number } {
  const root = slideXml.documentElement;
  const shapeTree = elements(root, NS.p, "spTree")[0] ?? null;
  if (!shapeTree) {
    return {
      slide: { number, title: "", bullets: [], paragraphs: [] },
      shapes: 0,
    };
  }

  let shapes = 0;
  let title = "";
  const bodyParagraphs: string[] = [];

  for (const shape of elements(shapeTree, NS.p, "sp")) {
    shapes += 1;
    const parsed = shapeParagraphs(shape);
    const nonEmpty = parsed.paragraphs.filter((value) => value.length > 0);
    if (nonEmpty.length === 0) continue;

    const isTitle =
      parsed.placeholder === "title" ||
      parsed.placeholder === "ctrTitle" ||
      parsed.placeholder === "subTitle";

    if (isTitle && !title) {
      title = nonEmpty.join(" ");
      continue;
    }
    bodyParagraphs.push(...nonEmpty);
  }

  for (const frame of elements(shapeTree, NS.p, "graphicFrame")) {
    shapes += 1;
    bodyParagraphs.push(...tableParagraphs(frame));
  }

  if (!title && bodyParagraphs.length > 0) {
    title = bodyParagraphs.shift() ?? "";
  }

  return {
    slide: {
      number,
      title,
      bullets: bodyParagraphs,
      paragraphs: [title, ...bodyParagraphs].filter((value) => value.length > 0),
    },
    shapes,
  };
}

export async function parsePptx(file: Blob): Promise<PptxDocument> {
  const zip = await openOfficeZip(file);
  const presentation = await readZipXml(zip, "ppt/presentation.xml");
  if (!presentation) {
    throw new AppError(
      "UTI-017",
      tPick(
        "File ini tidak memiliki isi presentasi yang bisa dibaca. Simpan ulang sebagai PPTX.",
        "This file has no readable presentation content. Re-save it as PPTX.",
      ),
    );
  }

  const root = presentation.documentElement;
  const sizeElement = firstChild(root, NS.p, "sldSz");
  const cx = Number(attribute(sizeElement, "cx") ?? 0);
  const cy = Number(attribute(sizeElement, "cy") ?? 0);
  const widthPt =
    Number.isFinite(cx) && cx > 0 ? cx / 12700 : DEFAULT_SLIDE_WIDTH;
  const heightPt =
    Number.isFinite(cy) && cy > 0 ? cy / 12700 : DEFAULT_SLIDE_HEIGHT;

  const rels = await readRelationships(zip, "ppt/_rels/presentation.xml.rels");
  const slideIds = elements(root, NS.p, "sldIdLst").flatMap((list) =>
    Array.from(list.children).filter(
      (child): child is Element =>
        child.namespaceURI === NS.p && child.localName === "sldId",
    ),
  );

  const slidePaths: string[] = [];
  for (const slideId of slideIds) {
    const relId = attribute(slideId, "id", NS.r);
    const target = relId ? rels.get(relId) : null;
    if (target) slidePaths.push(joinPartPath("ppt", target));
  }

  if (slidePaths.length === 0) {
    const candidates = Object.keys(zip.files)
      .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
      .sort((a, b) => {
        const indexOf = (value: string) =>
          Number(/slide(\d+)\.xml$/.exec(value)?.[1] ?? 0);
        return indexOf(a) - indexOf(b);
      });
    slidePaths.push(...candidates);
  }

  if (slidePaths.length === 0) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Presentasi ini tidak memiliki slide.",
        "This presentation has no slides.",
      ),
    );
  }

  const slides: PptxSlide[] = [];
  let shapes = 0;
  for (let index = 0; index < slidePaths.length; index += 1) {
    const xml = await readZipXml(zip, slidePaths[index]);
    if (!xml) continue;
    const parsed = parseSlide(xml, slides.length + 1);
    slides.push(parsed.slide);
    shapes += parsed.shapes;
  }

  const hasText = slides.some((slide) => slide.paragraphs.length > 0);
  if (!hasText) {
    throw new AppError(
      "UTI-019",
      tPick(
        "Presentasi ini tidak memiliki teks yang bisa diubah.",
        "This presentation has no text that can be converted.",
      ),
    );
  }

  return {
    slides,
    widthPt: Math.min(2400, Math.max(160, widthPt)),
    heightPt: Math.min(2400, Math.max(120, heightPt)),
    shapes,
  };
}

type FontPair = { regular: PDFFont; bold: PDFFont };

function drawWrapped(
  page: PDFPage,
  text: string,
  font: PDFFont,
  size: number,
  x: number,
  top: number,
  maxWidth: number,
  lineHeight: number,
  color: ReturnType<typeof rgb>,
  maxLines: number,
): { nextTop: number; replaced: number } {
  const wrapped = wrapText(text, font, size, maxWidth);
  const lines = wrapped.lines.slice(0, Math.max(1, maxLines));
  let cursorTop = top;
  for (const line of lines) {
    if (!line) {
      cursorTop -= lineHeight * 0.6;
      continue;
    }
    page.drawText(line, {
      x,
      y: cursorTop - size,
      size,
      font,
      color,
    });
    cursorTop -= lineHeight;
  }
  return { nextTop: cursorTop, replaced: wrapped.replaced };
}

function renderSlide(
  page: PDFPage,
  slide: PptxSlide,
  total: number,
  width: number,
  height: number,
  fonts: FontPair,
): number {
  let replaced = 0;
  const margin = Math.max(22, Math.min(width, height) * 0.065);
  const contentWidth = width - margin * 2;

  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(1, 1, 1) });

  page.drawText(String(slide.number), {
    x: margin,
    y: height - margin + 4,
    size: Math.max(8, height * 0.018),
    font: fonts.bold,
    color: MUTED,
  });

  page.drawLine({
    start: { x: margin, y: height - margin },
    end: { x: width - margin, y: height - margin },
    thickness: 0.8,
    color: RULE,
  });

  let top = height - margin - Math.max(12, height * 0.03);

  const titleSize = Math.min(38, Math.max(17, height * 0.072));
  if (slide.title) {
    const result = drawWrapped(
      page,
      slide.title,
      fonts.bold,
      titleSize,
      margin,
      top,
      contentWidth,
      titleSize * 1.22,
      INK,
      3,
    );
    replaced += result.replaced;
    top = result.nextTop - Math.max(6, height * 0.012);

    page.drawLine({
      start: { x: margin, y: top + 8 },
      end: { x: margin + Math.min(64, contentWidth * 0.16), y: top + 8 },
      thickness: 2.4,
      color: ACCENT,
    });
    top -= Math.max(10, height * 0.022);
  }

  const bodySize = Math.min(22, Math.max(11, height * 0.042));
  const lineHeight = bodySize * 1.4;
  const bulletIndent = Math.max(14, bodySize * 0.95);
  const bottomLimit = margin + height * 0.03;
  const maxLines = Math.max(1, Math.floor((top - bottomLimit) / lineHeight));

  let used = 0;
  for (const bullet of slide.bullets) {
    if (used >= maxLines) break;
    const remaining = maxLines - used;
    const result = drawWrapped(
      page,
      bullet,
      fonts.regular,
      bodySize,
      margin + bulletIndent,
      top,
      contentWidth - bulletIndent,
      lineHeight,
      INK,
      remaining,
    );
    replaced += result.replaced;
    const consumed = Math.max(1, Math.round((top - result.nextTop) / lineHeight));

    page.drawCircle({
      x: margin + bodySize * 0.32,
      y: top - bodySize * 0.56,
      size: Math.max(1.6, bodySize * 0.11),
      color: ACCENT,
    });

    top = result.nextTop - Math.max(2, bodySize * 0.18);
    used += consumed;
  }

  if (!slide.title && slide.bullets.length === 0) {
    page.drawText(
      sanitizeForWinAnsi(
        tPick("(Slide tanpa teks)", "(Slide has no text)"),
      ).text,
      {
        x: margin,
        y: height / 2,
        size: bodySize,
        font: fonts.regular,
        color: MUTED,
      },
    );
  }

  const footer = `${slide.number} / ${total}`;
  const footerSize = Math.max(7.5, height * 0.018);
  const footerWidth = fonts.regular.widthOfTextAtSize(footer, footerSize);
  page.drawText(footer, {
    x: width - margin - footerWidth,
    y: Math.max(10, margin * 0.32),
    size: footerSize,
    font: fonts.regular,
    color: MUTED,
  });

  return replaced;
}

export async function pptxToPdf(
  file: Blob,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<PptxToPdfResult> {
  try {
    ensureNotAborted(signal);
    onProgress({
      value: 6,
      label: tPick("Membaca presentasi...", "Reading the presentation..."),
    });

    const documentData = await parsePptx(file);
    ensureNotAborted(signal);

    onProgress({
      value: 16,
      label: tPick(
        `${documentData.slides.length} slide ditemukan.`,
        `${documentData.slides.length} slides found.`,
      ),
    });

    const pdf = await PDFDocument.create();
    const fonts: FontPair = {
      regular: await pdf.embedFont(StandardFonts.Helvetica),
      bold: await pdf.embedFont(StandardFonts.HelveticaBold),
    };

    let replacedCharacters = 0;
    const total = documentData.slides.length;

    for (let index = 0; index < total; index += 1) {
      ensureNotAborted(signal);
      const slide = documentData.slides[index];
      const page = pdf.addPage([documentData.widthPt, documentData.heightPt]);
      replacedCharacters += renderSlide(
        page,
        slide,
        total,
        documentData.widthPt,
        documentData.heightPt,
        fonts,
      );

      onProgress({
        value: 16 + ((index + 1) / total) * 74,
        label: tPick(
          `Menyusun slide ${index + 1} dari ${total}...`,
          `Laying out slide ${index + 1} of ${total}...`,
        ),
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
      slides: total,
      shapes: documentData.shapes,
      replacedCharacters,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw error;
  }
}
