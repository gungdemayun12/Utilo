import JSZip from "jszip";
import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { cleanXmlText, escapeXml } from "./ooxml";

export type TextToDocxOptions = {
  fontFamily: "sans" | "serif";
  fontSize: number;
  paper: "a4" | "f4" | "letter";
  headingDetection: boolean;
  title?: string;
  signal?: AbortSignal;
};

export type TextToDocxResult = {
  blob: Blob;
  paragraphs: number;
  headings: number;
  characters: number;
  removedCharacters: number;
};

const PAGE_SIZES = {
  a4: { w: 11906, h: 16838 },
  f4: { w: 11906, h: 18706 },
  letter: { w: 12240, h: 15840 },
} as const;

const FONT_NAMES = {
  sans: { ascii: "Calibri", hAnsi: "Calibri", cs: "Arial" },
  serif: { ascii: "Georgia", hAnsi: "Georgia", cs: "Times New Roman" },
} as const;

type Block = {
  kind: "paragraph" | "heading1" | "heading2" | "heading3" | "bullet" | "title";
  text: string;
};

function classifyLines(text: string, headingDetection: boolean): Block[] {
  const blocks: Block[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");

  for (const rawLine of lines) {
    const line = rawLine.replace(/\t/g, "    ").trimEnd();
    const trimmed = line.trim();

    if (trimmed === "") {
      blocks.push({ kind: "paragraph", text: "" });
      continue;
    }

    if (headingDetection) {
      const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
      if (heading) {
        const level = heading[1].length;
        blocks.push({
          kind:
            level === 1
              ? "heading1"
              : level === 2
                ? "heading2"
                : "heading3",
          text: heading[2].trim(),
        });
        continue;
      }
    }

    const bullet = headingDetection ? /^[-*•]\s+(.*)$/.exec(trimmed) : null;
    if (bullet) {
      blocks.push({ kind: "bullet", text: bullet[1].trim() });
      continue;
    }

    blocks.push({ kind: "paragraph", text: trimmed });
  }

  while (blocks.length > 0 && blocks[blocks.length - 1].text === "") {
    blocks.pop();
  }

  return blocks;
}

function runXml(text: string, fontSize: number): string {
  const size = Math.round(fontSize * 2);
  return `<w:r><w:rPr><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function paragraphXml(block: Block, fontSize: number): string {
  if (block.text === "") {
    return `<w:p><w:pPr><w:spacing w:before="0" w:after="80"/></w:pPr></w:p>`;
  }

  if (block.kind === "heading1") {
    return `<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(block.text)}</w:t></w:r></w:p>`;
  }
  if (block.kind === "heading2") {
    return `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(block.text)}</w:t></w:r></w:p>`;
  }
  if (block.kind === "heading3") {
    return `<w:p><w:pPr><w:pStyle w:val="Heading3"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(block.text)}</w:t></w:r></w:p>`;
  }
  if (block.kind === "bullet") {
    return `<w:p><w:pPr><w:ind w:left="420" w:hanging="280"/><w:spacing w:before="0" w:after="80"/></w:pPr><w:r><w:rPr><w:sz w:val="${Math.round(fontSize * 2)}"/><w:szCs w:val="${Math.round(fontSize * 2)}"/></w:rPr><w:t xml:space="preserve">• ${escapeXml(block.text)}</w:t></w:r></w:p>`;
  }
  return `<w:p><w:pPr><w:spacing w:before="0" w:after="120" w:line="276" w:lineRule="auto"/></w:pPr>${runXml(block.text, fontSize)}</w:p>`;
}

function documentXml(
  options: TextToDocxOptions,
  blocks: Block[],
  title: string,
): string {
  const page = PAGE_SIZES[options.paper];
  const titleXml = title
    ? `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:t xml:space="preserve">${escapeXml(title)}</w:t></w:r></w:p>`
    : "";

  const content = blocks
    .map((block) => paragraphXml(block, options.fontSize))
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>${titleXml}${content}<w:sectPr><w:pgSz w:w="${page.w}" w:h="${page.h}"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

function stylesXml(fontFamily: "sans" | "serif"): string {
  const font = FONT_NAMES[fontFamily];
  const fontXml = `<w:rFonts w:ascii="${font.ascii}" w:hAnsi="${font.hAnsi}" w:cs="${font.cs}"/>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr>${fontXml}<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID" w:eastAsia="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="240"/></w:pPr><w:rPr><w:b/><w:color w:val="1C1B18"/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="140"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="1C1B18"/><w:sz w:val="34"/><w:szCs w:val="34"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1C1B18"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="100"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:color w:val="33302B"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>
</w:styles>`;
}

function contentTypesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;
}

function rootRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;
}

function documentRelsXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;
}

function coreXml(title: string): string {
  const escapedTitle = escapeXml(cleanXmlText(title));
  const now = new Date().toISOString().slice(0, 19) + "Z";
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${escapedTitle}</dc:title><dc:creator>Utilo</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created>
<dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified>
</cp:coreProperties>`;
}

function appXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Utilo</Application><Company>Utilo</Company></Properties>`;
}

function countRemoved(text: string): number {
  const matches = text.match(
    // eslint-disable-next-line no-control-regex -- intentionally counts XML 1.0 control chars
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,
  );
  return matches ? matches.length : 0;
}

export async function textToDocx(
  rawText: string,
  options: TextToDocxOptions,
  onProgress: ProgressFn,
): Promise<TextToDocxResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    const cleaned = cleanXmlText(rawText);
    if (cleaned.trim().length === 0) {
      throw new AppError(
        "UTI-019",
        tPick(
          "Tulis atau tempel teks terlebih dahulu.",
          "Write or paste some text first.",
        ),
      );
    }

    onProgress({
      value: 8,
      label: tPick("Menyusun paragraf...", "Arranging paragraphs..."),
    });

    const blocks = classifyLines(cleaned, options.headingDetection);
    const removedCharacters = countRemoved(rawText);
    const characters = cleaned.replace(/\s/g, "").length;
    const headings = blocks.filter((block) =>
      block.kind.startsWith("heading"),
    ).length;
    const title = (options.title ?? "").trim();

    ensureNotAborted(signal);
    onProgress({
      value: 40,
      label: tPick(
        `${blocks.length} paragraf disusun.`,
        `${blocks.length} paragraphs arranged.`,
      ),
    });

    const zip = new JSZip();
    zip.file("[Content_Types].xml", contentTypesXml());
    zip.file("_rels/.rels", rootRelsXml());
    zip.file("word/document.xml", documentXml(options, blocks, title));
    zip.file("word/styles.xml", stylesXml(options.fontFamily));
    zip.file("word/_rels/document.xml.rels", documentRelsXml());
    zip.file("docProps/core.xml", coreXml(title || "Dokumen"));
    zip.file("docProps/app.xml", appXml());

    ensureNotAborted(signal);
    onProgress({ value: 78, label: tPick("Mengemas DOCX...", "Packaging DOCX...") });

    const blob = await zip.generateAsync(
      {
        type: "blob",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      },
      (metadata) => {
        onProgress({
          value: 78 + metadata.percent * 0.2,
          label: tPick("Mengemas DOCX...", "Packaging DOCX..."),
        });
      },
    );

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      paragraphs: blocks.filter((block) => block.text.length > 0).length,
      headings,
      characters,
      removedCharacters,
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw error;
  }
}
