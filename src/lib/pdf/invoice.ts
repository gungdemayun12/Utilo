import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { AppError, mapError } from "../errors/AppError";
import { getActiveLocale, tPick, type Locale } from "../i18n/locale";
import { PAPER_SIZES } from "../image/toPdf";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { sanitizeForWinAnsi, wrapText } from "./textToPdf";

export type InvoiceTemplate = "bersih" | "tegas" | "garis" | "klasik";
export type InvoicePaper = "a4" | "f4" | "letter";
export type InvoiceAccent = "tinta" | "hijau" | "biru" | "marun";

export type InvoiceItem = {
  description: string;
  quantity: string;
  price: string;
};

export type InvoiceData = {
  businessName: string;
  businessDetail: string;
  clientName: string;
  clientDetail: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  items: InvoiceItem[];
  taxPercent: string;
  discount: string;
  notes: string;
  footerNote: string;
};

export type InvoiceOptions = {
  template: InvoiceTemplate;
  paper: InvoicePaper;
  accent: InvoiceAccent;
  signal?: AbortSignal;
};

export type InvoiceResult = {
  blob: Blob;
  pages: number;
  replacedCharacters: number;
};

export type InvoiceTotals = {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
};

const MM_TO_PT = 72 / 25.4;

type RGB = ReturnType<typeof rgb>;

const ACCENTS: Record<InvoiceAccent, { hex: string; value: RGB }> = {
  tinta: { hex: "#1c1b18", value: rgb(0.11, 0.106, 0.094) },
  hijau: { hex: "#0f6b4a", value: rgb(0.0588, 0.4196, 0.2902) },
  biru: { hex: "#1e3a5f", value: rgb(0.1176, 0.2275, 0.3725) },
  marun: { hex: "#7a2b2b", value: rgb(0.4784, 0.1686, 0.1686) },
};

const INK = rgb(0.11, 0.106, 0.094);
const MUTED = rgb(0.42, 0.404, 0.373);
const HAIRLINE = rgb(0.82, 0.8, 0.76);
const WHITE = rgb(1, 1, 1);

export type InvoiceMetrics = {
  pageWidth: number;
  pageHeight: number;
  margin: number;
  contentWidth: number;
  body: number;
  small: number;
  name: number;
  title: number;
  leading: number;
  entryGap: number;
  accentHex: string;
};

export function invoiceMetrics(options: {
  template: InvoiceTemplate;
  paper: InvoicePaper;
  accent: InvoiceAccent;
}): InvoiceMetrics {
  const paper = PAPER_SIZES[options.paper];
  const margin = 15 * MM_TO_PT;
  const klasik = options.template === "klasik";
  const tegas = options.template === "tegas";

  return {
    pageWidth: paper.width,
    pageHeight: paper.height,
    margin,
    contentWidth: paper.width - margin * 2,
    body: 10,
    small: 8.5,
    name: klasik ? 20 : tegas ? 18 : 17,
    title: klasik ? 13 : tegas ? 22 : 25,
    leading: 1.4,
    entryGap: 12,
    accentHex: ACCENTS[options.accent].hex,
  };
}

export function emptyInvoice(): InvoiceData {
  return {
    businessName: "",
    businessDetail: "",
    clientName: "",
    clientDetail: "",
    invoiceNumber: "",
    issueDate: "",
    dueDate: "",
    currency: "Rp",
    items: [{ description: "", quantity: "1", price: "" }],
    taxPercent: "",
    discount: "",
    notes: "",
    footerNote: "",
  };
}

export const INVOICE_LIMITS = {
  items: 20,
  name: 60,
  number: 30,
  currency: 8,
  detail: 260,
  notes: 520,
  footerNote: 140,
} as const;

/**
 * Membaca angka dari isian pengguna. Pemisah ribuan diabaikan agar
 * "1.500.000" dan "1500000" diperlakukan sama.
 */
export function parseAmount(value: string): number {
  const cleaned = value.replace(/[^\d.-]/g, "");
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : 0;
}

function numberLocale(locale: Locale): string {
  return locale === "en" ? "en-US" : "id-ID";
}

/** Memformat nominal dengan pemisah ribuan mengikuti bahasa aktif. */
export function formatMoney(value: number, currency: string): string {
  const formatted = new Intl.NumberFormat(numberLocale(getActiveLocale()), {
    maximumFractionDigits: 2,
  }).format(value);
  const prefix = currency.trim();
  return prefix ? `${prefix} ${formatted}` : formatted;
}

/** Memformat angka kuantitas tanpa mata uang. */
export function formatQuantity(value: number): string {
  return new Intl.NumberFormat(numberLocale(getActiveLocale()), {
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Mengubah tanggal ISO (dari input type="date") menjadi label yang enak dibaca.
 * Nilai yang bukan ISO dibiarkan apa adanya.
 */
export function formatDateLabel(value: string): string {
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return trimmed;
  return new Intl.DateTimeFormat(numberLocale(getActiveLocale()), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function invoiceTotals(data: InvoiceData): InvoiceTotals {
  const subtotal = data.items.reduce(
    (sum, item) => sum + parseAmount(item.quantity) * parseAmount(item.price),
    0,
  );
  const discount = Math.min(Math.max(0, parseAmount(data.discount)), subtotal);
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * (Math.max(0, parseAmount(data.taxPercent)) / 100);
  return { subtotal, discount, tax, total: taxable + tax };
}

function activeItems(data: InvoiceData): InvoiceItem[] {
  const filled = data.items.filter(
    (item) =>
      item.description.trim().length > 0 || parseAmount(item.price) !== 0,
  );
  return filled.slice(0, INVOICE_LIMITS.items);
}

/**
 * Menyusun invoice menjadi PDF. Empat tata letak tersedia: bersih (minimal),
 * tegas (pita warna), garis (bergaris), dan klasik (serif formal).
 *
 * Semua teks melewati sanitizeForWinAnsi karena StandardFonts pdf-lib hanya
 * mendukung WinAnsi. Karakter di luar rentang diganti dan jumlahnya dilaporkan.
 */
export async function buildInvoice(
  data: InvoiceData,
  options: InvoiceOptions,
  onProgress: ProgressFn,
): Promise<InvoiceResult> {
  const { signal } = options;

  try {
    if (data.businessName.trim().length === 0) {
      throw new AppError(
        "UTI-016",
        tPick(
          "Isi nama usaha atau pengirim dulu.",
          "Enter your business or sender name first.",
        ),
      );
    }

    const m = invoiceMetrics(options);
    const template = options.template;
    const serif = template === "klasik";
    const accent = ACCENTS[options.accent].value;

    ensureNotAborted(signal);
    onProgress({ value: 8, label: tPick("Menyiapkan halaman...", "Preparing pages...") });

    const doc = await PDFDocument.create();
    const regular = await doc.embedFont(
      serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica,
    );
    const bold = await doc.embedFont(
      serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold,
    );
    const italic = await doc.embedFont(
      serif ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique,
    );

    const { pageWidth, pageHeight, margin, body } = m;
    const frame = { left: margin, right: pageWidth - margin };
    const frameWidth = frame.right - frame.left;
    const titleText = tPick("FAKTUR", "INVOICE");

    let replaced = 0;

    function clean(text: string): string {
      const result = sanitizeForWinAnsi(text);
      replaced += result.replaced;
      return result.text;
    }

    function money(value: number): string {
      return formatMoney(value, data.currency);
    }

    const businessName = clean(data.businessName).trim();
    const invoiceNumber = clean(data.invoiceNumber).trim();

    const metaPairs: Array<[string, string]> = [];
    if (invoiceNumber) metaPairs.push([tPick("Nomor", "No."), invoiceNumber]);
    if (data.issueDate.trim()) {
      metaPairs.push([tPick("Tanggal", "Date"), clean(formatDateLabel(data.issueDate))]);
    }
    if (data.dueDate.trim()) {
      metaPairs.push([tPick("Jatuh tempo", "Due"), clean(formatDateLabel(data.dueDate))]);
    }

    const items = activeItems(data);
    const totals = invoiceTotals(data);

    let page: PDFPage = doc.addPage([pageWidth, pageHeight]);
    const pages: PDFPage[] = [page];
    let y = pageHeight - margin;

    function text(
      value: string,
      x: number,
      baseline: number,
      size: number,
      font: PDFFont,
      color: RGB,
      opacity = 1,
    ) {
      if (!value) return;
      page.drawText(value, { x, y: baseline, size, font, color, opacity });
    }

    function right(
      value: string,
      xRight: number,
      baseline: number,
      size: number,
      font: PDFFont,
      color: RGB,
      minX = frame.left,
      opacity = 1,
    ) {
      if (!value) return;
      const width = font.widthOfTextAtSize(value, size);
      page.drawText(value, {
        x: Math.max(minX, xRight - width),
        y: baseline,
        size,
        font,
        color,
        opacity,
      });
    }

    function center(value: string, baseline: number, size: number, font: PDFFont, color: RGB) {
      if (!value) return;
      const width = font.widthOfTextAtSize(value, size);
      page.drawText(value, { x: (pageWidth - width) / 2, y: baseline, size, font, color });
    }

    function drawContinuation() {
      const size = m.small;
      const baseline = pageHeight - margin;
      text(businessName, frame.left, baseline - size, size, bold, INK);
      right(
        `${titleText}${invoiceNumber ? ` · ${invoiceNumber}` : ""}`,
        frame.right,
        baseline - size,
        size,
        regular,
        MUTED,
      );
      const ruleY = baseline - size - 6;
      page.drawLine({
        start: { x: frame.left, y: ruleY },
        end: { x: frame.right, y: ruleY },
        thickness: 0.7,
        color: HAIRLINE,
      });
      y = ruleY - 16;
    }

    function newPage() {
      page = doc.addPage([pageWidth, pageHeight]);
      pages.push(page);
      drawContinuation();
    }

    function need(height: number) {
      if (y - height < margin + 26) newPage();
    }

    function tableColumns() {
      const amountWidth = Math.max(64, Math.min(96, frameWidth * 0.22));
      const priceWidth = amountWidth;
      const qtyWidth = Math.max(38, Math.min(56, frameWidth * 0.13));
      const amountRight = frame.right;
      const priceRight = amountRight - amountWidth - 10;
      const qtyRight = priceRight - priceWidth - 10;
      const descWidth = qtyRight - qtyWidth - 10 - frame.left;
      return { amountRight, priceRight, qtyRight, descWidth };
    }

    // ——— Header ———
    function drawBoldBand() {
      const bandHeight = m.name * 1.3 + margin * 0.95;
      const center = pageHeight - bandHeight / 2;
      page.drawRectangle({
        x: 0,
        y: pageHeight - bandHeight,
        width: pageWidth,
        height: bandHeight,
        color: accent,
      });

      text(businessName, frame.left, center + m.name * 0.12, m.name, bold, WHITE);
      const detailLine = data.businessDetail.split("\n")[0]?.trim() ?? "";
      if (detailLine) {
        text(clean(detailLine), frame.left, center - m.small * 1.7, m.small, regular, WHITE, 0.85);
      }

      right(titleText, frame.right, center + 8, 22, bold, WHITE);
      if (invoiceNumber) {
        right(invoiceNumber, frame.right, center - 9, m.small, regular, WHITE, frame.left, 0.85);
      }

      y = pageHeight - bandHeight - 18;
    }

    function drawKlasikHead() {
      const top = pageHeight - margin;
      const nameWidth = bold.widthOfTextAtSize(businessName, m.name);
      text(businessName, (pageWidth - nameWidth) / 2, top - m.name, m.name, bold, INK);
      y = top - m.name * 1.3;

      if (data.businessDetail.trim()) {
        const wrapped = wrapText(clean(data.businessDetail).trim(), regular, m.small, frameWidth * 0.8);
        replaced += wrapped.replaced;
        for (const line of wrapped.lines) {
          if (!line) {
            y -= m.small * 0.9;
            continue;
          }
          center(line, y - m.small, m.small, regular, MUTED);
          y -= m.small * 1.35;
        }
      }

      y -= 6;
      page.drawLine({
        start: { x: frame.left, y },
        end: { x: frame.right, y },
        thickness: 1,
        color: accent,
      });
      page.drawLine({
        start: { x: frame.left, y: y - 2.5 },
        end: { x: frame.right, y: y - 2.5 },
        thickness: 0.5,
        color: HAIRLINE,
      });
      y -= 16;
    }

    function drawHeader() {
      if (template === "tegas") {
        drawBoldBand();
        return;
      }
      if (template === "klasik") {
        drawKlasikHead();
        return;
      }

      const top = pageHeight - margin - (template === "garis" ? 12 : 0);
      if (template === "garis") {
        page.drawRectangle({
          x: frame.left,
          y: pageHeight - margin + 4,
          width: frameWidth,
          height: 4,
          color: accent,
        });
      }

      text(businessName, frame.left, top - m.name, m.name, bold, INK);
      let leftY = top - m.name * 1.2;
      if (data.businessDetail.trim()) {
        const wrapped = wrapText(clean(data.businessDetail).trim(), regular, m.small, frameWidth * 0.54);
        replaced += wrapped.replaced;
        for (const line of wrapped.lines) {
          if (!line) {
            leftY -= m.small * 0.9;
            continue;
          }
          text(line, frame.left, leftY - m.small, m.small, regular, MUTED);
          leftY -= m.small * 1.35;
        }
      }

      let rightY = top;
      right(titleText, frame.right, rightY - m.title, m.title, bold, accent);
      rightY -= m.title * 1.15;
      for (const [label, value] of metaPairs) {
        right(`${label}: ${value}`, frame.right, rightY - m.small, m.small, regular, MUTED);
        rightY -= m.small * 1.5;
      }

      y = Math.min(leftY, rightY) - 10;
      page.drawLine({
        start: { x: frame.left, y },
        end: { x: frame.right, y },
        thickness: template === "garis" ? 1 : 0.8,
        color: template === "garis" ? accent : HAIRLINE,
      });
      y -= 14;
    }

    // ——— Bill-to + meta row ———
    function drawInfoRow() {
      const top = y;
      const metaInRow = template === "tegas" || template === "klasik";

      let leftY = top;
      text(
        clean(tPick("Ditagihkan kepada", "Bill to")).toUpperCase(),
        frame.left,
        leftY - m.small,
        m.small,
        bold,
        MUTED,
      );
      leftY -= m.small * 1.7;

      const clientName = clean(data.clientName).trim();
      if (clientName) {
        text(clientName, frame.left, leftY - body, body + 1, bold, INK);
        leftY -= (body + 1) * 1.3;
      }

      if (data.clientDetail.trim()) {
        const wrapped = wrapText(clean(data.clientDetail).trim(), regular, m.small, frameWidth * 0.56);
        replaced += wrapped.replaced;
        for (const line of wrapped.lines) {
          if (!line) {
            leftY -= m.small * 0.8;
            continue;
          }
          text(line, frame.left, leftY - m.small, m.small, regular, MUTED);
          leftY -= m.small * 1.35;
        }
      }

      let rightY = top;
      if (metaInRow) {
        for (const [label, value] of metaPairs) {
          right(`${label}: ${value}`, frame.right, rightY - m.small, m.small, regular, MUTED);
          rightY -= m.small * 1.5;
        }
        rightY -= 4;
      }

      y = Math.min(leftY, rightY) - 14;
    }

    // ——— Item table ———
    function drawTableHeader() {
      const cols = tableColumns();
      const size = m.small;
      const height = size * 2.5;
      const pad = template === "tegas" ? 7 : 0;

      if (template === "tegas") {
        page.drawRectangle({
          x: frame.left,
          y: y - height,
          width: frameWidth,
          height,
          color: accent,
        });
      } else if (template === "garis") {
        page.drawRectangle({ x: frame.left, y: y - 1.5, width: frameWidth, height: 1.5, color: accent });
      } else {
        page.drawLine({
          start: { x: frame.left, y },
          end: { x: frame.right, y },
          thickness: 0.9,
          color: INK,
        });
      }

      const baseline = y - height + size * 0.85;
      const headColor = template === "tegas" ? WHITE : INK;
      text(tPick("Deskripsi", "Description"), frame.left + pad, baseline, size, bold, headColor);
      right(tPick("Jumlah", "Qty"), cols.qtyRight, baseline, size, bold, headColor);
      right(tPick("Harga", "Price"), cols.priceRight, baseline, size, bold, headColor);
      right(tPick("Total", "Amount"), cols.amountRight - pad, baseline, size, bold, headColor);
      y -= height;
    }

    function drawItemRow(item: InvoiceItem) {
      const cols = tableColumns();
      const size = body;
      const quantity = parseAmount(item.quantity);
      const price = parseAmount(item.price);
      const amount = quantity * price;
      const description = clean(item.description).trim() || "-";
      const wrapped = wrapText(description, regular, size, cols.descWidth);
      replaced += wrapped.replaced;

      const lineHeight = size * 1.35;
      const rowHeight = wrapped.lines.length * lineHeight + 9;

      if (y - rowHeight < margin + 26) {
        newPage();
        drawTableHeader();
      }

      let lineY = y;
      wrapped.lines.forEach((line, index) => {
        text(line, frame.left, lineY - size, size, regular, INK);
        if (index === 0) {
          right(formatQuantity(quantity), cols.qtyRight, lineY - size, size, regular, INK);
          right(money(price), cols.priceRight, lineY - size, size, regular, INK);
          right(money(amount), cols.amountRight, lineY - size, size, bold, INK);
        }
        lineY -= lineHeight;
      });

      y -= rowHeight;
      page.drawLine({
        start: { x: frame.left, y: y + 4 },
        end: { x: frame.right, y: y + 4 },
        thickness: 0.5,
        color: HAIRLINE,
      });
    }

    function drawTotals() {
      const boxWidth = Math.min(280, frameWidth * 0.55);
      const boxX = frame.right - boxWidth;

      const rows: Array<[string, string]> = [
        [tPick("Subtotal", "Subtotal"), money(totals.subtotal)],
      ];
      if (totals.discount > 0) {
        rows.push([tPick("Diskon", "Discount"), `- ${money(totals.discount)}`]);
      }
      if (totals.tax > 0) {
        const percent = formatQuantity(Math.max(0, parseAmount(data.taxPercent)));
        rows.push([`${tPick("Pajak", "Tax")} (${percent}%)`, money(totals.tax)]);
      }

      const rowHeight = body * 1.9;
      const totalRowHeight = body * 2.4;
      need(rowHeight * rows.length + totalRowHeight + 24);

      y -= 6;
      page.drawLine({
        start: { x: boxX, y: y + 2 },
        end: { x: frame.right, y: y + 2 },
        thickness: 0.6,
        color: HAIRLINE,
      });
      y -= 6;

      for (const [label, value] of rows) {
        text(label, boxX, y - body, body, regular, MUTED);
        right(value, frame.right, y - body, body, regular, INK);
        y -= rowHeight;
      }

      if (template === "tegas") {
        page.drawRectangle({
          x: boxX - 10,
          y: y - totalRowHeight + 5,
          width: boxWidth + 10,
          height: totalRowHeight - 5,
          color: accent,
        });
        text(tPick("Total", "Total"), boxX - 2, y - body - 3, body + 1, bold, WHITE);
        right(money(totals.total), frame.right - 8, y - body - 3, body + 1, bold, WHITE);
      } else {
        page.drawLine({
          start: { x: boxX, y: y + 3 },
          end: { x: frame.right, y: y + 3 },
          thickness: template === "garis" ? 1.2 : 0.9,
          color: accent,
        });
        text(tPick("Total", "Total"), boxX, y - body - 3, body + 1, bold, INK);
        right(money(totals.total), frame.right, y - body - 3, body + 1, bold, accent);
      }
      y -= totalRowHeight;
    }

    function drawNotes() {
      const note = data.notes.trim();
      if (!note) return;
      const size = m.small;
      const wrapped = wrapText(clean(note), regular, size, frameWidth * 0.72);
      replaced += wrapped.replaced;

      need(size * 1.8 + wrapped.lines.length * size * 1.4 + 12);
      y -= 10;
      text(
        clean(tPick("Catatan", "Notes")).toUpperCase(),
        frame.left,
        y - size,
        size,
        bold,
        template === "tegas" ? accent : MUTED,
      );
      y -= size * 1.8;

      for (const line of wrapped.lines) {
        if (!line) {
          y -= size * 0.8;
          continue;
        }
        need(size * 1.4);
        text(line, frame.left, y - size, size, regular, MUTED);
        y -= size * 1.4;
      }
    }

    // ——— Render ———
    drawHeader();
    ensureNotAborted(signal);
    onProgress({ value: 30, label: tPick("Menyusun rincian...", "Laying out items...") });

    drawInfoRow();
    drawTableHeader();

    items.forEach((item, index) => {
      ensureNotAborted(signal);
      drawItemRow(item);
      onProgress({
        value: 30 + ((index + 1) / Math.max(1, items.length)) * 45,
        label: tPick("Menyusun rincian...", "Laying out items..."),
      });
    });

    drawTotals();
    drawNotes();

    // Footer + page numbers
    const footer = data.footerNote.trim() ? clean(data.footerNote).split("\n")[0].trim() : "";
    const footerSize = m.small * 0.95;
    pages.forEach((item, index) => {
      const baseline = margin * 0.55;
      if (footer) {
        const width = regular.widthOfTextAtSize(footer, footerSize);
        item.drawText(footer, {
          x: (pageWidth - width) / 2,
          y: baseline,
          size: footerSize,
          font: italic,
          color: MUTED,
        });
      }
      if (pages.length > 1) {
        const label = `${index + 1} / ${pages.length}`;
        const width = regular.widthOfTextAtSize(label, footerSize);
        item.drawText(label, {
          x: frame.right - width,
          y: baseline,
          size: footerSize,
          font: regular,
          color: MUTED,
        });
      }
    });

    onProgress({ value: 90, label: tPick("Menyiapkan PDF...", "Building PDF...") });

    doc.setTitle(`${businessName} - ${titleText}${invoiceNumber ? ` ${invoiceNumber}` : ""}`);
    doc.setAuthor(businessName);
    doc.setCreator("Utilo");
    doc.setProducer("Utilo");
    doc.setKeywords([titleText]);

    const bytes = await doc.save({ useObjectStreams: true });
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
