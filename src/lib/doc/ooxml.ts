import JSZip from "jszip";
import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export const NS = {
  w: "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
  a: "http://schemas.openxmlformats.org/drawingml/2006/main",
  p: "http://schemas.openxmlformats.org/presentationml/2006/main",
  r: "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  rel: "http://schemas.openxmlformats.org/package/2006/relationships",
  s: "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
  cp: "http://schemas.openxmlformats.org/package/2006/metadata/core-properties",
  dc: "http://purl.org/dc/elements/1.1/",
  dcterms: "http://purl.org/dc/terms/",
} as const;

export type XmlParent = Document | Element;

export async function openOfficeZip(blob: Blob): Promise<JSZip> {
  try {
    return await JSZip.loadAsync(blob);
  } catch {
    throw new AppError(
      "UTI-002",
      tPick(
        "File ini bukan dokumen Office yang valid.",
        "This file is not a valid Office document.",
      ),
    );
  }
}

export async function readZipText(
  zip: JSZip,
  path: string,
): Promise<string | null> {
  const entry = zip.file(path);
  if (!entry) return null;
  return entry.async("text");
}

export function parseXml(text: string): Document {
  const document = new DOMParser().parseFromString(text, "application/xml");
  if (document.getElementsByTagName("parsererror").length > 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Isi dokumen tidak bisa dibaca.",
        "The document contents could not be read.",
      ),
    );
  }
  return document;
}

export async function readZipXml(
  zip: JSZip,
  path: string,
): Promise<Document | null> {
  const text = await readZipText(zip, path);
  return text ? parseXml(text) : null;
}

export function elements(
  parent: XmlParent,
  namespace: string,
  localName: string,
): Element[] {
  return Array.from(parent.getElementsByTagNameNS(namespace, localName));
}

export function childElements(
  parent: Element | null,
  namespace: string,
  localName: string,
): Element[] {
  if (!parent) return [];
  return Array.from(parent.children).filter(
    (element) =>
      element.namespaceURI === namespace && element.localName === localName,
  );
}

export function firstChild(
  parent: Element | null,
  namespace: string,
  localName: string,
): Element | null {
  if (!parent) return null;
  for (const element of Array.from(parent.children)) {
    if (
      element.namespaceURI === namespace &&
      element.localName === localName
    ) {
      return element;
    }
  }
  return null;
}

export function attribute(
  element: Element | null | undefined,
  name: string,
  namespace?: string,
): string | null {
  if (!element) return null;
  return namespace
    ? element.getAttributeNS(namespace, name)
    : element.getAttribute(name);
}

export function valueOf(element: Element | null): string | null {
  return attribute(element, "val");
}

export function textOf(element: Element | null): string {
  return element?.textContent ?? "";
}

export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Remove characters that are not legal in XML 1.0. */
export function cleanXmlText(text: string): string {
  return text.replace(
    // eslint-disable-next-line no-control-regex -- intentionally strips XML 1.0 control chars
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,
    "",
  );
}

/** Resolve a relationship target against a package folder. */
export function joinPartPath(baseDir: string, target: string): string {
  if (target.startsWith("/")) return target.replace(/^\/+/, "");
  const parts = `${baseDir}/${target}`.split("/");
  const output: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") output.pop();
    else output.push(part);
  }
  return output.join("/");
}

export async function readRelationships(
  zip: JSZip,
  path: string,
): Promise<Map<string, string>> {
  const document = await readZipXml(zip, path);
  const relationships = new Map<string, string>();
  if (!document) return relationships;

  for (const relationship of elements(document, NS.rel, "Relationship")) {
    const id = relationship.getAttribute("Id");
    const target = relationship.getAttribute("Target");
    if (id && target) relationships.set(id, target);
  }
  return relationships;
}

export function sortByNumber(files: string[], pattern: RegExp): string[] {
  return files
    .map((file) => {
      const match = pattern.exec(file);
      return match ? { file, index: Number(match[1]) } : null;
    })
    .filter((item): item is { file: string; index: number } => item !== null)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.file);
}

export function isZipSignature(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  );
}
