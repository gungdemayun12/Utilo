import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export const MAX_ENCODING_CHARS = 500_000;

function checkInputLength(input: string): void {
  if (input.length > MAX_ENCODING_CHARS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Teks terlalu panjang (maksimal ${MAX_ENCODING_CHARS.toLocaleString("id-ID")} karakter).`,
        `Text is too long (maximum ${MAX_ENCODING_CHARS.toLocaleString("en-US")} characters).`,
      ),
    );
  }
}

export function encodeBase64Utf8(input: string): string {
  checkInputLength(input);
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function decodeBase64Utf8(input: string): string {
  checkInputLength(input);
  const cleaned = input.replace(/\s+/g, "");
  if (cleaned.length === 0) return "";

  // Support standard Base64 and URL-safe Base64 (- and _).
  const normalized = cleaned.replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Format Base64 tidak valid. Pastikan hanya berisi karakter Base64 yang benar.",
        "Invalid Base64 format. Ensure it only contains valid Base64 characters.",
      ),
    );
  }

  const padded =
    normalized.length % 4 === 0
      ? normalized
      : normalized + "=".repeat(4 - (normalized.length % 4));

  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new AppError(
      "UTI-016",
      tPick("Gagal mendekode Base64.", "Failed to decode Base64."),
    );
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new AppError(
      "UTI-016",
      tPick(
        "Hasil dekode bukan teks UTF-8 yang valid.",
        "Decoded bytes are not valid UTF-8 text.",
      ),
    );
  }
}

export function encodeUrlSafe(input: string): string {
  checkInputLength(input);
  return encodeURIComponent(input);
}

export function decodeUrlSafe(input: string): string {
  checkInputLength(input);
  try {
    return decodeURIComponent(input);
  } catch {
    throw new AppError(
      "UTI-016",
      tPick(
        "Format URL encoding tidak valid (urutan % rusak).",
        "Invalid URL encoding (malformed % sequence).",
      ),
    );
  }
}

export type InspectedJwt = {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  hasSignature: boolean;
  verified: false;
  expired: boolean | null;
  expiresAt: string | null;
};

export function inspectJwt(token: string): InspectedJwt {
  checkInputLength(token);
  const trimmed = token.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1]) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Token JWT harus terdiri dari 3 bagian yang dipisahkan titik (header.payload.signature).",
        "JWT token must have 3 dot-separated parts (header.payload.signature).",
      ),
    );
  }

  let headerRaw: string;
  let payloadRaw: string;
  try {
    headerRaw = decodeBase64Utf8(parts[0]);
    payloadRaw = decodeBase64Utf8(parts[1]);
  } catch {
    throw new AppError(
      "UTI-016",
      tPick("Bagian header atau payload JWT bukan Base64URL yang valid.", "JWT header or payload is not valid Base64URL."),
    );
  }

  let header: unknown;
  let payload: unknown;
  try {
    header = JSON.parse(headerRaw);
    payload = JSON.parse(payloadRaw);
  } catch {
    throw new AppError(
      "UTI-016",
      tPick("Header atau payload JWT bukan JSON yang valid.", "JWT header or payload is not valid JSON."),
    );
  }

  if (
    !header ||
    typeof header !== "object" ||
    Array.isArray(header) ||
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    throw new AppError(
      "UTI-016",
      tPick("Struktur objek JWT tidak valid.", "Invalid JWT object structure."),
    );
  }

  const payloadRecord = payload as Record<string, unknown>;
  let expired: boolean | null = null;
  let expiresAt: string | null = null;
  if (typeof payloadRecord.exp === "number" && Number.isFinite(payloadRecord.exp)) {
    const expMs = payloadRecord.exp * 1000;
    expired = Date.now() >= expMs;
    expiresAt = new Date(expMs).toISOString();
  }

  return {
    header: header as Record<string, unknown>,
    payload: payloadRecord,
    hasSignature: parts[2].length > 0,
    verified: false,
    expired,
    expiresAt,
  };
}
