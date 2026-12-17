const RESERVED_WINDOWS_NAMES = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "COM5",
  "COM6",
  "COM7",
  "COM8",
  "COM9",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "LPT5",
  "LPT6",
  "LPT7",
  "LPT8",
  "LPT9",
]);

// Control characters are stripped from file names on purpose.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;
const ILLEGAL_CHARS = /[<>:"/\\|?*]/g;

export function sanitizeFileName(input: string, fallback = "utilo"): string {
  const withoutPath = input.replace(/\\/g, "/").split("/").pop() ?? "";
  let name = withoutPath
    .replace(CONTROL_CHARS, "")
    .replace(ILLEGAL_CHARS, "-")
    .replace(/\s+/g, " ")
    .trim();

  name = name.replace(/^\.+/, "").replace(/\.+$/, "");

  if (!name) return fallback;

  const dotIndex = name.lastIndexOf(".");
  const stem = (dotIndex > 0 ? name.slice(0, dotIndex) : name).toUpperCase();

  if (RESERVED_WINDOWS_NAMES.has(stem)) {
    name = `utilo-${name}`;
  }

  if (name.length > 120) {
    const lastDot = name.lastIndexOf(".");
    const extension = lastDot > 0 ? name.slice(lastDot) : "";
    const base = lastDot > 0 ? name.slice(0, lastDot) : name;
    name = `${base.slice(0, Math.max(1, 120 - extension.length))}${extension}`;
  }

  return name;
}

export function baseName(input: string, fallback = "utilo"): string {
  const safe = sanitizeFileName(input, fallback);
  const dotIndex = safe.lastIndexOf(".");
  if (dotIndex > 0) return safe.slice(0, dotIndex);
  return safe;
}

export function withExtension(base: string, extension: string): string {
  const cleanExtension = extension.replace(/^\./, "");
  return sanitizeFileName(`${base}.${cleanExtension}`);
}

export function outputName(
  original: string,
  suffix: string,
  extension: string,
): string {
  const base = baseName(original);
  return sanitizeFileName(`${base}-${suffix}.${extension.replace(/^\./, "")}`);
}

export function numberedName(
  original: string,
  pageNumber: number,
  extension: string,
): string {
  const base = baseName(original);
  const padded = String(pageNumber).padStart(2, "0");
  return sanitizeFileName(`${base}-halaman-${padded}.${extension.replace(/^\./, "")}`);
}

export function rangeName(
  original: string,
  pages: number[],
  extension: string,
): string {
  const base = baseName(original);
  const first = pages[0] ?? 1;
  const last = pages[pages.length - 1] ?? first;
  const label = pages.length === 1 ? String(first) : `${first}-${last}`;
  return sanitizeFileName(`${base}-halaman-${label}.${extension.replace(/^\./, "")}`);
}

export function mimeExtension(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "application/pdf") return "pdf";
  if (mime === "application/zip") return "zip";
  return "jpg";
}

export const PROVIDER_SUFFIX = "utilo";

// Menandai hasil unduhan dengan nama penyedia sebelum ekstensi,
// mis. "laporan.pdf" menjadi "laporan-utilo.pdf". Idempoten: nama yang
// sudah berakhiran "-utilo" tidak ditandai ulang.
export function providerName(input: string, provider = PROVIDER_SUFFIX): string {
  const safe = sanitizeFileName(input, provider);
  const dot = safe.lastIndexOf(".");
  const base = dot > 0 ? safe.slice(0, dot) : safe;
  const extension = dot > 0 ? safe.slice(dot) : "";
  const stamp = `-${provider}`;
  if (base.toLowerCase().endsWith(stamp)) return safe;

  // Potong batang nama lebih dulu supaya sufiks penyedia tidak pernah
  // terpotong oleh batas 120 karakter pada sanitizeFileName.
  const room = Math.max(1, 120 - stamp.length - extension.length);
  const trimmed = base.slice(0, room);
  return `${trimmed}${stamp}${extension}`;
}

export function uniqueFileName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }

  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : "";
  let index = 2;
  let candidate = `${base}-${index}${extension}`;

  while (used.has(candidate)) {
    index += 1;
    candidate = `${base}-${index}${extension}`;
  }

  used.add(candidate);
  return candidate;
}
