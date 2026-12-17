/**
 * Konversi PDF ke DOCX dengan mengekstrak teks per halaman dan menyusunnya
 * ke dalam format DOCX yang valid menggunakan JSZip.
 *
 * DOCX adalah file ZIP berisi XML. Implementasi ini tidak memerlukan library
 * docx eksternal — cukup JSZip yang sudah tersedia di project.
 */
import JSZip from "jszip";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { openPdfDocument } from "./pdfjs";

export type PdfToDocxResult = {
  blob: Blob;
  pages: number;
  characters: number;
};

/** Escape karakter XML agar aman disisipkan ke dalam XML. */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Ubah satu halaman teks menjadi elemen <w:p> (paragraf) DOCX.
 * Setiap baris menjadi run sendiri agar struktur terbaca.
 */
function pageToDocxParagraphs(pageText: string, pageNum: number, totalPages: number): string {
  const lines = pageText.split("\n");
  const paragraphs: string[] = [];

  // Nomor halaman sebagai heading kecil jika lebih dari 1 halaman
  if (totalPages > 1) {
    const pageLabel = escapeXml(
      tPick(`Halaman ${pageNum}`, `Page ${pageNum}`),
    );
    paragraphs.push(`
      <w:p>
        <w:pPr>
          <w:pStyle w:val="Heading2"/>
          <w:spacing w:before="240" w:after="80"/>
        </w:pPr>
        <w:r>
          <w:rPr><w:color w:val="666666"/><w:sz w:val="18"/></w:rPr>
          <w:t>${pageLabel}</w:t>
        </w:r>
      </w:p>`);
  }

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      // Baris kosong → paragraf kosong pendek
      paragraphs.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="60"/></w:pPr></w:p>`);
    } else {
      paragraphs.push(`
      <w:p>
        <w:pPr><w:spacing w:before="0" w:after="100"/></w:pPr>
        <w:r>
          <w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>
          <w:t xml:space="preserve">${escapeXml(trimmed)}</w:t>
        </w:r>
      </w:p>`);
    }
  }

  return paragraphs.join("\n");
}

/** Konten utama XML document.xml */
function buildDocumentXml(allParagraphs: string, title: string): string {
  const escapedTitle = escapeXml(title);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document
  xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas"
  xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
  xmlns:v="urn:schemas-microsoft-com:vml"
  xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:w10="urn:schemas-microsoft-com:office:word"
  xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml"
  xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"
  xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"
  xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml"
  xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"
  mc:Ignorable="w14 wp14">
  <w:body>
    <w:p>
      <w:pPr>
        <w:pStyle w:val="Title"/>
        <w:spacing w:before="0" w:after="200"/>
      </w:pPr>
      <w:r>
        <w:rPr><w:b/><w:sz w:val="36"/></w:rPr>
        <w:t>${escapedTitle}</w:t>
      </w:r>
    </w:p>
    ${allParagraphs}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"
               w:header="709" w:footer="709" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

function buildRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"
    Target="styles.xml"/>
</Relationships>`;
}

function buildStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
          xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:lang w:val="id-ID" w:eastAsia="id-ID" w:bidi="ar-SA"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="160" w:line="259" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:spacing w:before="0" w:after="300"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:sz w:val="36"/>
      <w:szCs w:val="36"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:spacing w:before="240" w:after="80"/>
    </w:pPr>
    <w:rPr>
      <w:b/>
      <w:color w:val="666666"/>
      <w:sz w:val="18"/>
      <w:szCs w:val="18"/>
    </w:rPr>
  </w:style>
</w:styles>`;
}

function buildAppXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">
  <Application>Utilo</Application>
  <Company>Utilo</Company>
</Properties>`;
}

function buildCoreXml(title: string): string {
  const escapedTitle = escapeXml(title);
  const now = new Date().toISOString().slice(0, 19) + "Z";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties
  xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:dcterms="http://purl.org/dc/terms/"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapedTitle}</dc:title>
  <dc:creator>Utilo</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;
}

function buildContentTypesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml"
    ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml"
    ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml"
    ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml"
    ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;
}

function buildRootRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
    Target="word/document.xml"/>
  <Relationship Id="rId2"
    Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties"
    Target="docProps/core.xml"/>
  <Relationship Id="rId3"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties"
    Target="docProps/app.xml"/>
</Relationships>`;
}

export async function convertPdfToDocx(
  file: File,
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<PdfToDocxResult> {
  try {
    onProgress({ value: 5, label: tPick("Membuka PDF...", "Opening PDF...") });

    const pdfDoc = await openPdfDocument(file);
    const totalPages = pdfDoc.numPages;
    if (totalPages === 0) {
      throw new Error(tPick("PDF tidak memiliki halaman.", "PDF has no pages."));
    }

    ensureNotAborted(signal);

    const pageTexts: string[] = [];
    let totalChars = 0;

    for (let i = 1; i <= totalPages; i++) {
      ensureNotAborted(signal);
      onProgress({
        value: 5 + (i / totalPages) * 60,
        label: tPick(`Membaca halaman ${i}...`, `Reading page ${i}...`),
      });

      const page = await pdfDoc.getPage(i);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let lastY: number | null = null;

      for (const item of content.items) {
        if ("str" in item) {
          const str = item.str;
          const transform = item.transform as number[];
          const y = Math.round(transform[5]);

          if (lastY !== null && Math.abs(y - lastY) > 2) {
            lines.push("");
          }
          if (lines.length === 0 || lines[lines.length - 1] === "") {
            lines.push(str);
          } else {
            lines[lines.length - 1] += (item.hasEOL ? "\n" : " ") + str;
          }
          lastY = y;
        }
      }

      const text = lines.join("\n").trim();
      pageTexts.push(text);
      totalChars += text.length;
    }

    ensureNotAborted(signal);
    onProgress({ value: 70, label: tPick("Menyusun dokumen Word...", "Building Word document...") });

    const fileName = file.name.replace(/\.pdf$/i, "");
    const title = fileName || "Dokumen";

    const allParagraphs = pageTexts
      .map((text, index) => pageToDocxParagraphs(text, index + 1, totalPages))
      .join("\n");

    const zip = new JSZip();

    zip.file("[Content_Types].xml", buildContentTypesXml());
    zip.file("_rels/.rels", buildRootRelsXml());
    zip.file("word/document.xml", buildDocumentXml(allParagraphs, title));
    zip.file("word/_rels/document.xml.rels", buildRelsXml());
    zip.file("word/styles.xml", buildStylesXml());
    zip.file("docProps/core.xml", buildCoreXml(title));
    zip.file("docProps/app.xml", buildAppXml());

    ensureNotAborted(signal);
    onProgress({ value: 88, label: tPick("Mengemas DOCX...", "Packaging DOCX...") });

    const blob = await zip.generateAsync({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return { blob, pages: totalPages, characters: totalChars };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw error;
  }
}
