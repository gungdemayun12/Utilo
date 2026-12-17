// Percentage calculator — 4 common calculation modes.

export type PercentMode =
  | "of"      // X% of Y = ?          (e.g. 15% of 200 = 30)
  | "is"      // X is what % of Y?    (e.g. 30 is what % of 200 = 15%)
  | "change"  // % change from X to Y  (e.g. 200 → 250 = +25%)
  | "add"     // Add X% to Y           (e.g. 200 + 10% = 220)
  | "sub";    // Subtract X% from Y    (e.g. 200 - 10% = 180)

export type PercentResult =
  | { ok: true; answer: number; formatted: string; explanation: string; explanationEn: string }
  | { ok: false; error: string };

function fmt(n: number): string {
  if (!Number.isFinite(n)) return "?";
  const abs = Math.abs(n);
  if (abs >= 1e12) return n.toExponential(4);
  if (abs === 0) return "0";
  // Up to 8 significant figures, trim trailing zeros
  const decimals = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  return parseFloat(n.toFixed(decimals)).toLocaleString("id-ID", {
    maximumFractionDigits: 8,
  });
}

function parseNum(raw: string): number {
  return Number(raw.trim().replace(",", "."));
}

export function calcPercent(
  mode: PercentMode,
  aRaw: string,
  bRaw: string,
): PercentResult {
  const a = parseNum(aRaw);
  const b = parseNum(bRaw);

  if (mode === "of") {
    // a% of b
    if (!Number.isFinite(a) || aRaw.trim() === "") return { ok: false, error: "Masukkan nilai persentase." };
    if (!Number.isFinite(b) || bRaw.trim() === "") return { ok: false, error: "Masukkan nilai dasar." };
    const answer = (a / 100) * b;
    return {
      ok: true,
      answer,
      formatted: fmt(answer),
      explanation: `${fmt(a)}% × ${fmt(b)} = ${fmt(answer)}`,
      explanationEn: `${fmt(a)}% × ${fmt(b)} = ${fmt(answer)}`,
    };
  }

  if (mode === "is") {
    // a is what % of b?
    if (!Number.isFinite(a) || aRaw.trim() === "") return { ok: false, error: "Masukkan nilai bagian." };
    if (!Number.isFinite(b) || bRaw.trim() === "") return { ok: false, error: "Masukkan nilai total." };
    if (b === 0) return { ok: false, error: "Nilai total tidak boleh nol." };
    const answer = (a / b) * 100;
    return {
      ok: true,
      answer,
      formatted: `${fmt(answer)}%`,
      explanation: `(${fmt(a)} ÷ ${fmt(b)}) × 100 = ${fmt(answer)}%`,
      explanationEn: `(${fmt(a)} ÷ ${fmt(b)}) × 100 = ${fmt(answer)}%`,
    };
  }

  if (mode === "change") {
    // % change from a to b
    if (!Number.isFinite(a) || aRaw.trim() === "") return { ok: false, error: "Masukkan nilai awal." };
    if (!Number.isFinite(b) || bRaw.trim() === "") return { ok: false, error: "Masukkan nilai akhir." };
    if (a === 0) return { ok: false, error: "Nilai awal tidak boleh nol." };
    const answer = ((b - a) / Math.abs(a)) * 100;
    const sign = answer >= 0 ? "+" : "";
    return {
      ok: true,
      answer,
      formatted: `${sign}${fmt(answer)}%`,
      explanation: `((${fmt(b)} − ${fmt(a)}) ÷ |${fmt(a)}|) × 100 = ${sign}${fmt(answer)}%`,
      explanationEn: `((${fmt(b)} − ${fmt(a)}) ÷ |${fmt(a)}|) × 100 = ${sign}${fmt(answer)}%`,
    };
  }

  if (mode === "add") {
    // b + a% of b
    if (!Number.isFinite(a) || aRaw.trim() === "") return { ok: false, error: "Masukkan nilai persentase." };
    if (!Number.isFinite(b) || bRaw.trim() === "") return { ok: false, error: "Masukkan nilai dasar." };
    const added = (a / 100) * b;
    const answer = b + added;
    return {
      ok: true,
      answer,
      formatted: fmt(answer),
      explanation: `${fmt(b)} + (${fmt(a)}% × ${fmt(b)}) = ${fmt(b)} + ${fmt(added)} = ${fmt(answer)}`,
      explanationEn: `${fmt(b)} + (${fmt(a)}% × ${fmt(b)}) = ${fmt(b)} + ${fmt(added)} = ${fmt(answer)}`,
    };
  }

  if (mode === "sub") {
    // b - a% of b
    if (!Number.isFinite(a) || aRaw.trim() === "") return { ok: false, error: "Masukkan nilai persentase." };
    if (!Number.isFinite(b) || bRaw.trim() === "") return { ok: false, error: "Masukkan nilai dasar." };
    const subtracted = (a / 100) * b;
    const answer = b - subtracted;
    return {
      ok: true,
      answer,
      formatted: fmt(answer),
      explanation: `${fmt(b)} − (${fmt(a)}% × ${fmt(b)}) = ${fmt(b)} − ${fmt(subtracted)} = ${fmt(answer)}`,
      explanationEn: `${fmt(b)} − (${fmt(a)}% × ${fmt(b)}) = ${fmt(b)} − ${fmt(subtracted)} = ${fmt(answer)}`,
    };
  }

  return { ok: false, error: "Mode tidak dikenal." };
}
