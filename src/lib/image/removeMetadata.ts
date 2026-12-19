import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted } from "../types";
import { createCanvas, decodeImage } from "./decode";
import { canvasToBlob, extensionForMime, resolveMimeType } from "./encode";

export type ImageMetadataFormat = "jpeg" | "png" | "webp" | "unknown";

export type MetadataFindingKind =
  | "exif"
  | "gps"
  | "xmp"
  | "comment"
  | "icc"
  | "text"
  | "timestamp";

export type MetadataFinding = {
  kind: MetadataFindingKind;
  detail: string;
};

export type ImageMetadataReport = {
  format: ImageMetadataFormat;
  hasMetadata: boolean;
  hasExif: boolean;
  hasGps: boolean;
  hasXmp: boolean;
  hasComment: boolean;
  hasIcc: boolean;
  hasText: boolean;
  hasTimestamp: boolean;
  findings: MetadataFinding[];
};

export type RemoveMetadataOptions = {
  signal?: AbortSignal;
};

export type RemoveMetadataResult = {
  blob: Blob;
  mime: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
  width: number;
  height: number;
  before: ImageMetadataReport;
  after: ImageMetadataReport;
};

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function asciiText(bytes: Uint8Array): string {
  let out = "";
  for (let index = 0; index < bytes.length; index += 1) {
    out += String.fromCharCode(bytes[index]!);
  }
  return out;
}

function startsWithAscii(bytes: Uint8Array, prefix: string): boolean {
  if (bytes.length < prefix.length) return false;
  for (let index = 0; index < prefix.length; index += 1) {
    if (bytes[index] !== prefix.charCodeAt(index)) return false;
  }
  return true;
}

function startsWithBytes(bytes: Uint8Array, prefix: number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let index = 0; index < prefix.length; index += 1) {
    if (bytes[index] !== prefix[index]) return false;
  }
  return true;
}

function emptyReport(format: ImageMetadataFormat): ImageMetadataReport {
  return {
    format,
    hasMetadata: false,
    hasExif: false,
    hasGps: false,
    hasXmp: false,
    hasComment: false,
    hasIcc: false,
    hasText: false,
    hasTimestamp: false,
    findings: [],
  };
}

function addFinding(
  report: ImageMetadataReport,
  kind: MetadataFindingKind,
  detail: string,
): void {
  report.findings.push({ kind, detail });
  report.hasMetadata = true;
  if (kind === "exif") report.hasExif = true;
  else if (kind === "gps") report.hasGps = true;
  else if (kind === "xmp") report.hasXmp = true;
  else if (kind === "comment") report.hasComment = true;
  else if (kind === "icc") report.hasIcc = true;
  else if (kind === "text") report.hasText = true;
  else report.hasTimestamp = true;
}

function exifHasGps(tiff: Uint8Array): boolean {
  let start = 0;
  if (startsWithAscii(tiff, "Exif\u0000\u0000")) start = 6;
  if (tiff.length < start + 8) return false;

  const isIntel = tiff[start] === 0x49 && tiff[start + 1] === 0x49;
  const isMotorola = tiff[start] === 0x4d && tiff[start + 1] === 0x4d;
  if (!isIntel && !isMotorola) return false;
  const little = isIntel;

  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  if (view.getUint16(start + 2, little) !== 42) return false;
  const ifd = start + view.getUint32(start + 4, little);
  if (ifd + 2 > tiff.length) return false;

  const count = view.getUint16(ifd, little);
  for (let index = 0; index < count; index += 1) {
    const entry = ifd + 2 + index * 12;
    if (entry + 2 > tiff.length) break;
    const tag = view.getUint16(entry, little);
    if (tag === 0x8825) return true;
  }
  return false;
}

function addExifFinding(report: ImageMetadataReport, tiff: Uint8Array, detail: string): void {
  addFinding(report, "exif", detail);
  if (exifHasGps(tiff)) {
    addFinding(report, "gps", "GPS IFD");
  }
}

function inspectJpeg(bytes: Uint8Array, report: ImageMetadataReport): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2;

  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }

    let markerOffset = offset;
    while (markerOffset < bytes.length && bytes[markerOffset] === 0xff) {
      markerOffset += 1;
    }
    if (markerOffset >= bytes.length) break;

    const marker = bytes[markerOffset]!;
    offset = markerOffset + 1;

    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 2 > bytes.length) break;

    const length = view.getUint16(offset, false);
    if (length < 2) break;
    const payloadEnd = Math.min(bytes.length, offset + length);
    const payload = bytes.subarray(offset + 2, payloadEnd);

    if (marker === 0xe1) {
      if (startsWithAscii(payload, "Exif\u0000\u0000")) {
        addExifFinding(report, payload.subarray(6), "APP1 EXIF");
      } else if (
        startsWithAscii(payload, "http://ns.adobe.com/xap/1.0/\u0000") ||
        startsWithAscii(payload, "http://ns.adobe.com/xmp/extension/\u0000")
      ) {
        addFinding(report, "xmp", "APP1 XMP");
      }
    } else if (marker === 0xe2) {
      if (startsWithAscii(payload, "ICC_PROFILE\u0000")) {
        addFinding(report, "icc", "APP2 ICC profile");
      }
    } else if (marker === 0xed) {
      if (startsWithAscii(payload, "Photoshop 3.0\u0000")) {
        addFinding(report, "comment", "APP13 Photoshop/IPTC");
      }
    } else if (marker === 0xfe) {
      const text = asciiText(payload.subarray(0, 40)).replace(/\0+$/g, "");
      addFinding(report, "comment", text ? `COM: ${text}` : "COM");
    }

    offset += length;
  }
}

function chunkKeyword(data: Uint8Array): string {
  const nul = data.indexOf(0);
  const end = nul >= 0 ? nul : Math.min(data.length, 32);
  return asciiText(data.subarray(0, end)).trim();
}

function inspectPng(bytes: Uint8Array, report: ImageMetadataReport): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;

  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = asciiText(bytes.subarray(offset + 4, offset + 8));
    const dataStart = offset + 8;
    const dataEnd = Math.min(bytes.length, dataStart + length);
    if (dataStart + length > bytes.length) break;
    const data = bytes.subarray(dataStart, dataEnd);

    if (type === "IEND") break;

    if (type === "eXIf") {
      addExifFinding(report, data, "eXIf");
    } else if (type === "tEXt" || type === "zTXt" || type === "iTXt") {
      const keyword = chunkKeyword(data) || type;
      addFinding(report, "text", `${type}: ${keyword}`);
      if (keyword.toLowerCase() === "comment") {
        addFinding(report, "comment", `${type} Comment`);
      }
    } else if (type === "iCCP") {
      addFinding(report, "icc", "iCCP profile");
    } else if (type === "tIME") {
      addFinding(report, "timestamp", "tIME");
    }

    offset = dataStart + length + 4;
  }
}

function inspectWebp(bytes: Uint8Array, report: ImageMetadataReport): void {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 12;

  while (offset + 8 <= bytes.length) {
    const fourcc = asciiText(bytes.subarray(offset, offset + 4));
    const size = view.getUint32(offset + 4, true);
    const dataStart = offset + 8;
    if (dataStart + size > bytes.length) break;
    const data = bytes.subarray(dataStart, dataStart + size);

    if (fourcc === "EXIF") {
      addExifFinding(report, data, "EXIF chunk");
    } else if (fourcc === "XMP ") {
      addFinding(report, "xmp", "XMP chunk");
    } else if (fourcc === "ICCP") {
      addFinding(report, "icc", "ICCP chunk");
    }

    offset = dataStart + size + (size % 2);
  }
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const part of parts) total += part.length;
  const out = new Uint8Array(total);
  let position = 0;
  for (const part of parts) {
    out.set(part, position);
    position += part.length;
  }
  return out;
}

function stripJpegMetadata(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  let offset = 2;
  let changed = false;

  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) return bytes;
    let markerOffset = offset;
    while (markerOffset < bytes.length && bytes[markerOffset] === 0xff) {
      markerOffset += 1;
    }
    if (markerOffset >= bytes.length) return bytes;
    const marker = bytes[markerOffset]!;

    // Keep scan data and end-of-image trailing bytes verbatim.
    if (marker === 0xd9 || marker === 0xda) {
      parts.push(bytes.subarray(offset));
      offset = bytes.length;
      break;
    }
    if (
      marker === 0xd8 ||
      marker === 0x01 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      parts.push(bytes.subarray(offset, markerOffset + 1));
      offset = markerOffset + 1;
      continue;
    }
    if (markerOffset + 3 > bytes.length) return bytes;
    const length = view.getUint16(markerOffset + 1, false);
    const segmentEnd = markerOffset + 1 + length;
    if (length < 2 || segmentEnd > bytes.length) return bytes;

    // Drop EXIF/XMP/IPTC/ICC/comment application segments (APP1-APP13,
    // APP15, COM) while keeping JFIF (APP0) and Adobe (APP14).
    const isMetadata =
      marker === 0xfe ||
      (marker >= 0xe1 && marker <= 0xef && marker !== 0xee);
    if (isMetadata) changed = true;
    else parts.push(bytes.subarray(offset, segmentEnd));
    offset = segmentEnd;
  }

  if (!changed) return bytes;
  return concatBytes(parts);
}

const PNG_METADATA_CHUNKS = new Set([
  "eXIf",
  "tEXt",
  "zTXt",
  "iTXt",
  "iCCP",
  "tIME",
]);

function stripPngMetadata(bytes: Uint8Array): Uint8Array {
  if (!startsWithBytes(bytes, PNG_SIGNATURE)) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  let offset = 8;
  let changed = false;

  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = asciiText(bytes.subarray(offset + 4, offset + 8));
    const end = offset + 12 + length;
    if (end > bytes.length) return bytes;
    if (PNG_METADATA_CHUNKS.has(type)) changed = true;
    else parts.push(bytes.subarray(offset, end));
    offset = end;
    if (type === "IEND") break;
  }
  if (offset < bytes.length) parts.push(bytes.subarray(offset));

  if (!changed) return bytes;
  return concatBytes(parts);
}

function stripWebpMetadata(bytes: Uint8Array): Uint8Array {
  if (
    bytes.length < 12 ||
    !startsWithAscii(bytes, "RIFF") ||
    !startsWithAscii(bytes.subarray(8, 12), "WEBP")
  ) {
    return bytes;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const kept: Uint8Array[] = [];
  let offset = 12;
  let changed = false;

  while (offset + 8 <= bytes.length) {
    const fourcc = asciiText(bytes.subarray(offset, offset + 4));
    const size = view.getUint32(offset + 4, true);
    const dataStart = offset + 8;
    const dataEnd = dataStart + size;
    if (dataEnd > bytes.length) return bytes;
    const paddedEnd = dataEnd + (size % 2);

    if (fourcc === "EXIF" || fourcc === "XMP " || fourcc === "ICCP") {
      changed = true;
    } else if (fourcc === "VP8X" && size >= 1) {
      // Clear the ICC, EXIF, and XMP flags in the VP8X header.
      const copy = bytes.subarray(offset, Math.min(bytes.length, paddedEnd)).slice();
      copy[8] = copy[8]! & ~(0x20 | 0x08 | 0x04);
      kept.push(copy);
    } else {
      kept.push(bytes.subarray(offset, Math.min(bytes.length, paddedEnd)));
    }
    offset = paddedEnd;
  }

  if (!changed) return bytes;
  const body = concatBytes(kept);
  const out = new Uint8Array(12 + body.length);
  out.set(bytes.subarray(0, 4), 0);
  const riffSize = 4 + body.length;
  out[4] = riffSize & 0xff;
  out[5] = (riffSize >>> 8) & 0xff;
  out[6] = (riffSize >>> 16) & 0xff;
  out[7] = (riffSize >>> 24) & 0xff;
  out.set(bytes.subarray(8, 12), 8);
  out.set(body, 12);
  return out;
}

function stripEncodedMetadata(
  bytes: Uint8Array,
  mime: "image/jpeg" | "image/png" | "image/webp",
): Uint8Array {
  if (mime === "image/jpeg") return stripJpegMetadata(bytes);
  if (mime === "image/png") return stripPngMetadata(bytes);
  return stripWebpMetadata(bytes);
}

export function inspectImageMetadata(bytes: Uint8Array): ImageMetadataReport {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    const report = emptyReport("jpeg");
    inspectJpeg(bytes, report);
    return report;
  }

  if (startsWithBytes(bytes, PNG_SIGNATURE)) {
    const report = emptyReport("png");
    inspectPng(bytes, report);
    return report;
  }

  if (
    bytes.length >= 12 &&
    startsWithAscii(bytes, "RIFF") &&
    startsWithAscii(bytes.subarray(8, 12), "WEBP")
  ) {
    const report = emptyReport("webp");
    inspectWebp(bytes, report);
    return report;
  }

  return emptyReport("unknown");
}

export async function removeImageMetadata(
  file: File,
  options: RemoveMetadataOptions = {},
): Promise<RemoveMetadataResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    const inputBytes = new Uint8Array(await file.arrayBuffer());
    const before = inspectImageMetadata(inputBytes);
    ensureNotAborted(signal);

    const mime: "image/jpeg" | "image/png" | "image/webp" =
      before.format === "png"
        ? "image/png"
        : before.format === "webp"
          ? "image/webp"
          : resolveMimeType("original", file.type);

    const decoded = await decodeImage(file);
    try {
      ensureNotAborted(signal);
      const { canvas, context } = createCanvas(decoded.width, decoded.height);
      if (mime === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);
      ensureNotAborted(signal);

      const quality =
        mime === "image/jpeg" ? 0.92 : mime === "image/webp" ? 0.95 : undefined;
      const blob = await canvasToBlob(canvas, mime, quality);
      canvas.width = 1;
      canvas.height = 1;

      const encodedBytes = new Uint8Array(await blob.arrayBuffer());
      // Canvas encoders can re-embed ICC profiles (JPEG APP2, WebP ICCP)
      // and other ancillary chunks, so sanitize the encoded bytes before
      // re-inspecting and returning the downloadable file.
      const outputBytes = stripEncodedMetadata(encodedBytes, mime);
      const cleanBuffer = new ArrayBuffer(outputBytes.length);
      new Uint8Array(cleanBuffer).set(outputBytes);
      const after = inspectImageMetadata(new Uint8Array(cleanBuffer));

      return {
        blob: new Blob([cleanBuffer], { type: mime }),
        mime,
        extension: extensionForMime(mime),
        width: decoded.width,
        height: decoded.height,
        before,
        after,
      };
    } finally {
      decoded.close();
    }
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    if (error instanceof AppError) throw error;
    throw mapError(error);
  }
}

export function metadataFormatLabel(format: ImageMetadataFormat): string {
  if (format === "jpeg") return tPick("JPEG", "JPEG");
  if (format === "png") return tPick("PNG", "PNG");
  if (format === "webp") return tPick("WebP", "WebP");
  return tPick("Tidak dikenal", "Unknown");
}
