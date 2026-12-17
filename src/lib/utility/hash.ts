import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export type HashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512" | "SHA-1";

export const HASH_ALGORITHMS: HashAlgorithm[] = [
  "SHA-256",
  "SHA-384",
  "SHA-512",
  "SHA-1",
];

export const MAX_HASH_FILE_BYTES = 200 * 1024 * 1024;
export const MAX_HASH_TEXT_CHARS = 2_000_000;

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export async function hashBytes(
  data: ArrayBuffer,
  algorithm: HashAlgorithm,
): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new AppError("UTI-012");
  }
  const digest = await subtle.digest(algorithm, data);
  return toHex(digest);
}

export async function hashText(
  text: string,
  algorithm: HashAlgorithm,
): Promise<string> {
  if (text.length > MAX_HASH_TEXT_CHARS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Teks terlalu panjang (maksimal ${MAX_HASH_TEXT_CHARS.toLocaleString("id-ID")} karakter).`,
        `Text is too long (maximum ${MAX_HASH_TEXT_CHARS.toLocaleString("en-US")} characters).`,
      ),
    );
  }
  const bytes = new TextEncoder().encode(text);
  return hashBytes(bytes.buffer, algorithm);
}

export async function hashFile(
  file: File,
  algorithm: HashAlgorithm,
): Promise<string> {
  if (file.size > MAX_HASH_FILE_BYTES) {
    throw new AppError(
      "UTI-001",
      tPick(
        `File "${file.name}" terlalu besar. Batas cek hash adalah 200 MB.`,
        `File "${file.name}" is too large. Hash check limit is 200 MB.`,
      ),
    );
  }
  const buffer = await file.arrayBuffer();
  return hashBytes(buffer, algorithm);
}

export function compareHashes(
  computedHex: string,
  expectedInput: string,
): { validFormat: boolean; match: boolean } {
  const normalizedExpected = expectedInput.trim().toLowerCase();
  if (!normalizedExpected || !/^[0-9a-f]+$/.test(normalizedExpected)) {
    return { validFormat: false, match: false };
  }

  const normalizedComputed = computedHex.trim().toLowerCase();
  if (normalizedExpected.length !== normalizedComputed.length) {
    return { validFormat: true, match: false };
  }

  let diff = 0;
  for (let i = 0; i < normalizedComputed.length; i += 1) {
    diff |=
      normalizedComputed.charCodeAt(i) ^ normalizedExpected.charCodeAt(i);
  }
  return { validFormat: true, match: diff === 0 };
}
