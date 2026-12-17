import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { PAPER_SIZES } from "../image/toPdf";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { sanitizeForWinAnsi, wrapText } from "./textToPdf";

export type ResumeTemplate = "klasik" | "modern" | "ringkas" | "dua-kolom" | "elegan";
export type ResumePaper = "a4" | "f4" | "letter";
export type ResumeAccent = "tinta" | "hijau" | "biru" | "marun";
export type ResumeDensity = "rapat" | "normal" | "longgar";
export type ResumeMargin = "sempit" | "normal" | "lebar";

export type ResumeExperience = {
  role: string;
  company: string;
  period: string;
  detail: string;
};

export type ResumeEducation = {
  degree: string;
  school: string;
  period: string;
  note: string;
};

export type ResumeLanguage = {
  name: string;
  level: string;
};

export type ResumeCertification = {
  name: string;
  issuer: string;
  year: string;
};

export type ResumeData = {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  link: string;
  summary: string;
  experiences: ResumeExperience[];
  educations: ResumeEducation[];
  skills: string;
  languages: ResumeLanguage[];
  certifications: ResumeCertification[];
};

export type ResumeSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "languages"
  | "certifications";

export type ResumeOptions = {
  template: ResumeTemplate;
  paper: ResumePaper;
  accent: ResumeAccent;
  density: ResumeDensity;
  margin: ResumeMargin;
  fontSize: number;
  sections: Record<ResumeSectionKey, boolean>;
  photo?: { png: Uint8Array } | null;
  signal?: AbortSignal;
};

export type ResumeResult = {
  blob: Blob;
  pages: number;
  replacedCharacters: number;
};

const MM_TO_PT = 72 / 25.4;

const ACCENTS: Record<ResumeAccent, { hex: string; value: ReturnType<typeof rgb> }> = {
  tinta: { hex: "#1c1b18", value: rgb(0.11, 0.106, 0.094) },
  hijau: { hex: "#0f6b4a", value: rgb(0.0588, 0.4196, 0.2902) },
  biru: { hex: "#1e3a5f", value: rgb(0.1176, 0.2275, 0.3725) },
  marun: { hex: "#7a2b2b", value: rgb(0.4784, 0.1686, 0.1686) },
};

const INK = rgb(0.11, 0.106, 0.094);
const MUTED = rgb(0.42, 0.404, 0.373);
const HAIRLINE = rgb(0.812, 0.784, 0.729);

const DENSITY = {
  rapat: { leading: 1.28, sectionGap: 11, entryGap: 6.5 },
  normal: { leading: 1.4, sectionGap: 15, entryGap: 9.5 },
  longgar: { leading: 1.52, sectionGap: 19, entryGap: 12.5 },
} as const;

const MARGIN_MM = {
  sempit: 12,
  normal: 16,
  lebar: 22,
} as const;

export type ResumeMetrics = {
  pageWidth: number;
  pageHeight: number;
  margin: number;
  contentWidth: number;
  body: number;
  name: number;
  headline: number;
  contact: number;
  section: number;
  entry: number;
  meta: number;
  leading: number;
  sectionGap: number;
  entryGap: number;
  photo: number;
  accentHex: string;
};

export function resumeMetrics(options: {
  template: ResumeTemplate;
  paper: ResumePaper;
  accent: ResumeAccent;
  density: ResumeDensity;
  margin: ResumeMargin;
  fontSize: number;
}): ResumeMetrics {
  const paper = PAPER_SIZES[options.paper];
  const margin = MARGIN_MM[options.margin] * MM_TO_PT;
  const body = Math.min(12, Math.max(9, options.fontSize));
  const density = DENSITY[options.density];
  const compact = options.template === "ringkas";
  const classic = options.template === "klasik";
  const twoCol = options.template === "dua-kolom";
  const elegant = options.template === "elegan";

  return {
    pageWidth: paper.width,
    pageHeight: paper.height,
    margin,
    contentWidth: paper.width - margin * 2,
    body,
    name: body * (classic ? 2.42 : compact ? 2.02 : elegant ? 2.6 : twoCol ? 2.1 : 2.28),
    headline: body * 1.06,
    contact: body * 0.85,
    section: body * (compact ? 0.84 : 0.88),
    entry: body * 1.06,
    meta: body * 0.85,
    leading: density.leading - (compact ? 0.05 : 0),
    sectionGap: density.sectionGap * (compact ? 0.78 : 1),
    entryGap: density.entryGap * (compact ? 0.8 : 1),
    photo: body * (twoCol ? 8.0 : 6.6),
    accentHex: ACCENTS[options.accent].hex,
  };
}

export function emptyResume(): ResumeData {
  return {
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    city: "",
    link: "",
    summary: "",
    experiences: [{ role: "", company: "", period: "", detail: "" }],
    educations: [{ degree: "", school: "", period: "", note: "" }],
    skills: "",
    languages: [{ name: "", level: "" }],
    certifications: [{ name: "", issuer: "", year: "" }],
  };
}

export const RESUME_LIMITS = {
  experience: 6,
  education: 4,
  language: 4,
  certification: 4,
  summary: 700,
  detail: 460,
  skills: 420,
} as const;

type DrawOptions = {
  x: number;
  size: number;
  font: PDFFont;
  color: ReturnType<typeof rgb>;
};

/**
 * Menyusun CV menjadi PDF multi-halaman dengan tata letak yang konsisten.
 *
 * Semua teks melewati sanitizeForWinAnsi karena StandardFonts pdf-lib hanya
 * mendukung WinAnsi. Karakter di luar rentang diganti dengan padanan terdekat
 * dan jumlahnya dilaporkan ke pemanggil.
 */
export async function buildResume(
  data: ResumeData,
  options: ResumeOptions,
  onProgress: ProgressFn,
): Promise<ResumeResult> {
  const { signal } = options;

  try {
    if (data.fullName.trim().length === 0) {
      throw new AppError(
        "UTI-016",
        tPick("Isi nama lengkap dulu.", "Enter your full name first."),
      );
    }

    ensureNotAborted(signal);
    onProgress({
      value: 8,
      label: tPick("Menyiapkan halaman...", "Preparing pages..."),
    });

    const document = await PDFDocument.create();
    const classic = options.template === "klasik";
    const regular = await document.embedFont(
      classic ? StandardFonts.TimesRoman : StandardFonts.Helvetica,
    );
    const bold = await document.embedFont(
      classic ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold,
    );
    const italic = await document.embedFont(
      classic ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique,
    );

    const metrics = resumeMetrics(options);
    const accent = ACCENTS[options.accent].value;
    const { pageWidth, pageHeight, margin, contentWidth } = metrics;
    const bottom = margin;

    let photo: PDFImage | null = null;
    if (options.photo && options.photo.png.byteLength > 0) {
      photo = await document.embedPng(options.photo.png);
    }

    let page: PDFPage = document.addPage([pageWidth, pageHeight]);
    const pages: PDFPage[] = [page];
    let y = pageHeight - margin;
    let replaced = 0;

    function noteReplaced(count: number) {
      replaced += count;
    }

    function clean(text: string): string {
      const result = sanitizeForWinAnsi(text);
      noteReplaced(result.replaced);
      return result.text;
    }

    function newPage() {
      page = document.addPage([pageWidth, pageHeight]);
      pages.push(page);
      y = pageHeight - margin;
    }

    function need(height: number) {
      if (y - height < bottom) newPage();
    }

    function drawTextAt(
      text: string,
      baseline: number,
      { x, size, font, color }: DrawOptions,
    ) {
      if (text.length === 0) return;
      page.drawText(text, { x, y: baseline, size, font, color });
    }

    function drawRight(
      text: string,
      rightX: number,
      baseline: number,
      size: number,
      font: PDFFont,
      color: ReturnType<typeof rgb>,
    ) {
      if (text.length === 0) return;
      const width = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x: Math.max(margin, rightX - width),
        y: baseline,
        size,
        font,
        color,
      });
    }

    function drawTracked(
      text: string,
      x: number,
      baseline: number,
      size: number,
      font: PDFFont,
      color: ReturnType<typeof rgb>,
      tracking: number,
    ): number {
      let cursor = x;
      for (const char of text) {
        page.drawText(char, { x: cursor, y: baseline, size, font, color });
        cursor += font.widthOfTextAtSize(char, size) + tracking;
      }
      return cursor - x;
    }

    function paragraph(
      raw: string,
      settings: {
        x?: number;
        width?: number;
        size?: number;
        font?: PDFFont;
        color?: ReturnType<typeof rgb>;
        leading?: number;
        gapAfter?: number;
      } = {},
    ) {
      const text = clean(raw).trim();
      if (text.length === 0) return;

      const x = settings.x ?? margin;
      const width = settings.width ?? contentWidth - (x - margin);
      const size = settings.size ?? metrics.body;
      const font = settings.font ?? regular;
      const color = settings.color ?? INK;
      const leading = settings.leading ?? metrics.leading;
      const lineHeight = size * leading;

      const wrapped = wrapText(text, font, size, width);
      noteReplaced(wrapped.replaced);

      for (const line of wrapped.lines) {
        if (line.length === 0) {
          y -= lineHeight * 0.5;
          continue;
        }
        need(lineHeight);
        drawTextAt(line, y - size, { x, size, font, color });
        y -= lineHeight;
      }

      y -= settings.gapAfter ?? 0;
    }

    function sectionTitle(label: string) {
      const text = clean(label).toUpperCase();
      const size = metrics.section;
      // The heading travels with the first line of its section.
      const blockHeight = metrics.sectionGap + size + 24 + metrics.body * metrics.leading;

      need(blockHeight);
      y -= metrics.sectionGap;

      const baseline = y - size;

      if (options.template === "modern") {
        const width = drawTracked(text, margin, baseline, size, bold, accent, 1.1);
        const ruleY = baseline + size * 0.34;
        const startX = margin + width + 8;
        if (startX < pageWidth - margin) {
          page.drawLine({
            start: { x: startX, y: ruleY },
            end: { x: pageWidth - margin, y: ruleY },
            thickness: 0.6,
            color: HAIRLINE,
          });
        }
      } else if (options.template === "ringkas") {
        page.drawText(text, { x: margin, y: baseline, size, font: bold, color: INK });
        page.drawLine({
          start: { x: margin, y: baseline - 3.6 },
          end: { x: pageWidth - margin, y: baseline - 3.6 },
          thickness: 1,
          color: accent,
        });
      } else if (options.template === "elegan") {
        // Filled pill background for section heading
        const paddingH = 6;
        const pillH = size + 5;
        page.drawRectangle({
          x: margin - paddingH,
          y: baseline - 2,
          width: contentWidth + paddingH * 2,
          height: pillH,
          color: accent,
          opacity: 0.12,
        });
        drawTracked(text, margin, baseline, size, bold, accent, 1.1);
      } else if (options.template === "dua-kolom") {
        // Simple bold label with thin underline – used in right column
        page.drawText(text, { x: margin, y: baseline, size, font: bold, color: accent });
        page.drawLine({
          start: { x: margin, y: baseline - 3 },
          end: { x: pageWidth - margin, y: baseline - 3 },
          thickness: 0.5,
          color: accent,
        });
      } else {
        // klasik
        const width = drawTracked(text, margin, baseline, size, bold, accent, 1.4);
        const endX = Math.min(margin + width + 56, pageWidth - margin);
        page.drawLine({
          start: { x: margin, y: baseline - 4 },
          end: { x: endX, y: baseline - 4 },
          thickness: 0.6,
          color: HAIRLINE,
        });
      }

      y = baseline - 9;
    }

    function entryHeading(left: string, right: string, size: number) {
      const cleanRight = clean(right).trim();
      const rightWidth = cleanRight
        ? regular.widthOfTextAtSize(cleanRight, metrics.meta) + 14
        : 0;
      const leftWidth = Math.max(60, contentWidth - rightWidth);
      const cleanLeft = clean(left).trim();

      if (cleanLeft.length === 0 && cleanRight.length === 0) return;

      const wrapped = wrapText(cleanLeft, bold, size, leftWidth);
      noteReplaced(wrapped.replaced);
      const lineHeight = size * 1.2;

      // Keep the heading, its meta line, and the first bullet together so a
      // block never starts at the bottom of a page.
      need(
        lineHeight * Math.min(wrapped.lines.length, 2) +
          metrics.meta * 1.35 +
          metrics.body * metrics.leading,
      );

      wrapped.lines.forEach((line, index) => {
        if (index > 0) need(lineHeight);
        drawTextAt(line, y - size, {
          x: margin,
          size,
          font: bold,
          color: INK,
        });
        if (index === 0 && cleanRight.length > 0) {
          drawRight(cleanRight, pageWidth - margin, y - size, metrics.meta, regular, MUTED);
        }
        y -= lineHeight;
      });
    }

    function metaLine(text: string, font: PDFFont = italic) {
      const value = clean(text).trim();
      if (value.length === 0) return;
      const size = metrics.meta;
      const wrapped = wrapText(value, font, size, contentWidth);
      noteReplaced(wrapped.replaced);
      for (const line of wrapped.lines) {
        need(size * 1.35);
        drawTextAt(line, y - size, { x: margin, size, font, color: MUTED });
        y -= size * 1.35;
      }
    }

    function measureBullets(raw: string): number {
      const size = metrics.body;
      const indent = size * 1.1;

      return raw
        .split("\n")
        .map((chunk) => clean(chunk).replace(/^[\s\-*]+/, "").trim())
        .filter((text) => text.length > 0)
        .map((text) => wrapText(text, regular, size, contentWidth - indent))
        .reduce((sum, wrapped) => {
          noteReplaced(wrapped.replaced);
          return sum + wrapped.lines.length;
        }, 0);
    }

    function bullets(raw: string) {
      const size = metrics.body;
      const lineHeight = size * metrics.leading;
      const indent = size * 1.1;

      // Measure every bullet first so the whole list can be laid out with
      // real heights instead of guesses.
      const items = raw
        .split("\n")
        .map((chunk) => clean(chunk).replace(/^[\s\-*]+/, "").trim())
        .filter((text) => text.length > 0)
        .map((text) => {
          const wrapped = wrapText(text, regular, size, contentWidth - indent);
          noteReplaced(wrapped.replaced);
          return wrapped.lines;
        });

      // The bullet list is laid out as one block. Splitting it across a page
      // boundary is what produced bullet lists with no heading on page two, so
      // the whole list moves to the next page when it does not fit.
      const total = items.reduce((sum, item) => sum + item.length, 0);
      const space = y - bottom;
      if (space < lineHeight * total) newPage();

      for (const lines of items) {
        page.drawCircle({
          x: margin + 2.6,
          y: y - size * 0.7,
          size: 1.4,
          color: accent,
        });

        for (const line of lines) {
          if (y - lineHeight < bottom) newPage();
          drawTextAt(line, y - size, {
            x: margin + indent,
            size,
            font: regular,
            color: INK,
          });
          y -= lineHeight;
        }
      }
    }

    // ——— Header ———
    const headerTop = y;
    const photoSize = photo ? metrics.photo : 0;
    const twoColTemplate = options.template === "dua-kolom";
    const eleganTemplate = options.template === "elegan";

    // Elegan: draw a filled header band spanning the full page
    if (eleganTemplate) {
      const bandH = metrics.name * 1.6 + margin;
      page.drawRectangle({
        x: 0,
        y: pageHeight - bandH,
        width: pageWidth,
        height: bandH,
        color: accent,
      });
    }

    const textWidth = twoColTemplate
      ? contentWidth - photoSize - (photo ? 22 : 0)
      : contentWidth - (photo ? photoSize + 22 : 0);

    const nameColor = eleganTemplate ? rgb(1, 1, 1) : INK;
    const headlineColor = eleganTemplate ? rgb(1, 1, 1) : accent;
    const contactColor = eleganTemplate ? rgb(0.9, 0.88, 0.85) : MUTED;

    const nameText = clean(data.fullName).trim();
    const nameLines = wrapText(nameText, bold, metrics.name, textWidth).lines.slice(0, 3);

    for (const line of nameLines) {
      drawTextAt(line, y - metrics.name, {
        x: margin,
        size: metrics.name,
        font: bold,
        color: nameColor,
      });
      y -= metrics.name * 1.04;
    }

    if (data.headline.trim().length > 0) {
      y -= 2;
      paragraph(data.headline, {
        width: textWidth,
        size: metrics.headline,
        color: headlineColor,
        leading: 1.25,
      });
    }

    const contact = [data.phone, data.email, data.city, data.link]
      .map((item) => clean(item).trim())
      .filter((item) => item.length > 0)
      .join("  ·  ");

    if (contact.length > 0) {
      y -= 1;
      paragraph(contact, {
        width: textWidth,
        size: metrics.contact,
        color: contactColor,
        leading: 1.35,
      });
    }

    if (photo) {
      if (twoColTemplate) {
        // Two-column: photo goes to the right of the name in the header
        page.drawImage(photo, {
          x: pageWidth - margin - photoSize,
          y: headerTop - photoSize,
          width: photoSize,
          height: photoSize,
        });
        y = Math.min(y, headerTop - photoSize);
      } else {
        page.drawImage(photo, {
          x: pageWidth - margin - photoSize,
          y: headerTop - photoSize,
          width: photoSize,
          height: photoSize,
        });
        y = Math.min(y, headerTop - photoSize);
      }
    }

    // Reset y after elegan band so content starts below the band
    if (eleganTemplate) {
      const bandBottom = pageHeight - (metrics.name * 1.6 + margin);
      y = Math.min(y, bandBottom - 4);
    }

    y -= 8;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: options.template === "modern" || options.template === "elegan" ? 1.4 : 0.8,
      color: options.template === "klasik" ? HAIRLINE : accent,
    });
    y -= 4;

    const activeSections: Array<[ResumeSectionKey, () => void]> = [];

    if (options.sections.summary && data.summary.trim().length > 0) {
      activeSections.push(["summary", () => {
        sectionTitle(tPick("Ringkasan", "Summary"));
        paragraph(data.summary);
      }]);
    }

    if (options.sections.experience) {
      const entries = data.experiences.filter(
        (item) => item.role.trim() || item.company.trim() || item.detail.trim(),
      );
      if (entries.length > 0) {
        activeSections.push(["experience", () => {
          sectionTitle(tPick("Pengalaman", "Experience"));
          entries.slice(0, RESUME_LIMITS.experience).forEach((item) => {
            // Measure the whole entry first: heading, meta line, and the bullet
            // list move to the next page together instead of splitting.
            const detailLines = item.detail.trim()
              ? measureBullets(item.detail)
              : 0;
            const entryHeight =
              metrics.entry * 1.2 +
              metrics.meta * 1.35 +
              detailLines * metrics.body * metrics.leading +
              2 +
              metrics.entryGap;
            need(entryHeight);
            entryHeading(item.role, item.period, metrics.entry);
            metaLine(item.company);
            if (detailLines > 0) {
              y -= 2;
              bullets(item.detail);
            }
            y -= metrics.entryGap;
          });
        }]);
      }
    }

    if (options.sections.education) {
      const entries = data.educations.filter(
        (item) => item.degree.trim() || item.school.trim() || item.note.trim(),
      );
      if (entries.length > 0) {
        activeSections.push(["education", () => {
          sectionTitle(tPick("Pendidikan", "Education"));
          entries.slice(0, RESUME_LIMITS.education).forEach((item) => {
            need(metrics.body * metrics.leading * 3);
            entryHeading(item.degree, item.period, metrics.entry);
            metaLine(item.school);
            if (item.note.trim()) {
              paragraph(item.note, { size: metrics.body * 0.96 });
            }
            y -= metrics.entryGap;
          });
        }]);
      }
    }

    if (options.sections.skills && data.skills.trim().length > 0) {
      activeSections.push(["skills", () => {
        sectionTitle(tPick("Keahlian", "Skills"));
        paragraph(data.skills);
      }]);
    }

    if (options.sections.languages) {
      const entries = data.languages.filter((item) => item.name.trim());
      if (entries.length > 0) {
        activeSections.push(["languages", () => {
          sectionTitle(tPick("Bahasa", "Languages"));
          const line = entries
            .slice(0, RESUME_LIMITS.language)
            .map((item) => {
              const name = clean(item.name).trim();
              const level = clean(item.level).trim();
              return level ? `${name} (${level})` : name;
            })
            .join("  ·  ");
          paragraph(line);
        }]);
      }
    }

    if (options.sections.certifications) {
      const entries = data.certifications.filter((item) => item.name.trim());
      if (entries.length > 0) {
        activeSections.push(["certifications", () => {
          sectionTitle(tPick("Sertifikasi", "Certifications"));
          const line = entries
            .slice(0, RESUME_LIMITS.certification)
            .map((item) => {
              const name = clean(item.name).trim();
              const issuer = clean(item.issuer).trim();
              const year = clean(item.year).trim();
              const suffix = [issuer, year].filter(Boolean).join(", ");
              return suffix ? `${name} - ${suffix}` : name;
            })
            .join("\n");
          bullets(line);
        }]);
      }
    }

    activeSections.forEach(([, render], index) => {
      ensureNotAborted(signal);
      render();
      onProgress({
        value: 12 + ((index + 1) / Math.max(1, activeSections.length)) * 72,
        label: tPick("Menyusun isi CV", "Laying out the resume"),
      });
    });

    if (pages.length > 1) {
      pages.forEach((item, index) => {
        const label = `${index + 1} / ${pages.length}`;
        const size = 7.5;
        const width = regular.widthOfTextAtSize(label, size);
        item.drawText(label, {
          x: (pageWidth - width) / 2,
          y: margin * 0.45,
          size,
          font: regular,
          color: MUTED,
        });
      });
    }

    const fullName = clean(data.fullName).trim();
    document.setTitle(`${fullName} - CV`);
    document.setAuthor(fullName);
    document.setSubject(clean(data.headline).trim());
    document.setCreator("Utilo");
    document.setProducer("Utilo");
    document.setKeywords(["CV", "Resume"]);

    onProgress({ value: 92, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    const bytes = await document.save({ useObjectStreams: true });
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob: new Blob([copy], { type: "application/pdf" }),
      pages: pages.length,
      replacedCharacters: replaced,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  }
}
