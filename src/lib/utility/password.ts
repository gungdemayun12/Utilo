import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export type PasswordOptions = {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
};

export type PasswordStrength = "weak" | "fair" | "strong" | "very-strong";

export type GeneratedPasswordResult = {
  passwords: string[];
  entropyBits: number;
  poolSize: number;
  strength: PasswordStrength;
};

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const AMBIGUOUS = new Set(["0", "O", "1", "l", "I"]);

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_PASSWORD_COUNT = 10;

function stripAmbiguous(chars: string): string {
  return [...chars].filter((ch) => !AMBIGUOUS.has(ch)).join("");
}

/**
 * Unbiased random integer in [0, max) using crypto.getRandomValues + rejection sampling.
 */
function secureRandomIndex(max: number): number {
  if (max <= 0 || !Number.isInteger(max)) {
    throw new AppError("UTI-016");
  }
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues) {
    throw new AppError("UTI-012");
  }

  const range = 0x1_0000_0000;
  const limit = range - (range % max);
  const buf = new Uint32Array(1);

  while (true) {
    cryptoApi.getRandomValues(buf);
    const val = buf[0];
    if (val < limit) {
      return val % max;
    }
  }
}

function shuffleChars(chars: string[]): string[] {
  const arr = [...chars];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = secureRandomIndex(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function buildCharacterSets(options: PasswordOptions): string[] {
  const sets: string[] = [];
  const filter = (s: string) => (options.excludeAmbiguous ? stripAmbiguous(s) : s);

  if (options.uppercase) sets.push(filter(UPPER));
  if (options.lowercase) sets.push(filter(LOWER));
  if (options.numbers) sets.push(filter(NUMBERS));
  if (options.symbols) sets.push(filter(SYMBOLS));

  return sets.filter((s) => s.length > 0);
}

export function validatePasswordOptions(
  options: PasswordOptions,
  count: number,
): void {
  if (
    !Number.isInteger(options.length) ||
    options.length < MIN_PASSWORD_LENGTH ||
    options.length > MAX_PASSWORD_LENGTH
  ) {
    throw new AppError(
      "UTI-016",
      tPick(
        `Panjang password harus antara ${MIN_PASSWORD_LENGTH} dan ${MAX_PASSWORD_LENGTH} karakter.`,
        `Password length must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
      ),
    );
  }

  if (!Number.isInteger(count) || count < 1 || count > MAX_PASSWORD_COUNT) {
    throw new AppError(
      "UTI-016",
      tPick(
        `Jumlah password harus antara 1 dan ${MAX_PASSWORD_COUNT}.`,
        `Password count must be between 1 and ${MAX_PASSWORD_COUNT}.`,
      ),
    );
  }

  const sets = buildCharacterSets(options);
  if (sets.length === 0) {
    throw new AppError(
      "UTI-016",
      tPick(
        "Pilih minimal satu jenis karakter (huruf besar, kecil, angka, atau simbol).",
        "Select at least one character type (uppercase, lowercase, numbers, or symbols).",
      ),
    );
  }
}

export function estimateEntropyBits(length: number, poolSize: number): number {
  if (length <= 0 || poolSize <= 1) return 0;
  return Math.round(length * Math.log2(poolSize));
}

export function strengthFromEntropy(entropyBits: number): PasswordStrength {
  if (entropyBits >= 90) return "very-strong";
  if (entropyBits >= 65) return "strong";
  if (entropyBits >= 45) return "fair";
  return "weak";
}

export function generatePasswords(
  options: PasswordOptions,
  count = 1,
): GeneratedPasswordResult {
  validatePasswordOptions(options, count);

  const sets = buildCharacterSets(options);
  const fullPool = sets.join("");
  const poolSize = fullPool.length;
  const entropyBits = estimateEntropyBits(options.length, poolSize);
  const strength = strengthFromEntropy(entropyBits);

  const passwords: string[] = [];

  for (let n = 0; n < count; n += 1) {
    const chars: string[] = [];

    // Guarantee at least one character from each enabled set when length permits.
    for (const set of sets) {
      if (chars.length < options.length) {
        chars.push(set[secureRandomIndex(set.length)]);
      }
    }

    while (chars.length < options.length) {
      chars.push(fullPool[secureRandomIndex(poolSize)]);
    }

    passwords.push(shuffleChars(chars).join(""));
  }

  return {
    passwords,
    entropyBits,
    poolSize,
    strength,
  };
}
