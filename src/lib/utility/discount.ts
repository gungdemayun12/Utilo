export type DiscountInput = {
  price: number;
  discountPercent: number;
  extraPercent: number;
  taxPercent: number;
};

export type DiscountResult = {
  originalPrice: number;
  firstSaving: number;
  afterFirst: number;
  extraSaving: number;
  afterExtra: number;
  taxAmount: number;
  finalPrice: number;
  totalSaved: number;
  totalDiscountPercent: number;
};

const DECIMAL_PATTERN = /^-?(?:\d+\.?\d*|\.\d+)$/;

export function parseDecimal(raw: string): number | null {
  let text = raw.trim().replace(/\s+/g, "");
  if (text === "") return null;

  // Accept "1.234,56" style input as well as "1234.56" and "1234,56".
  if (text.includes(",") && text.includes(".")) {
    const lastComma = text.lastIndexOf(",");
    const lastDot = text.lastIndexOf(".");
    if (lastComma > lastDot) {
      text = text.replace(/\./g, "").replace(",", ".");
    } else {
      text = text.replace(/,/g, "");
    }
  } else {
    text = text.replace(",", ".");
  }

  if (!DECIMAL_PATTERN.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function calculateDiscount(input: DiscountInput): DiscountResult {
  const originalPrice = input.price;
  const afterFirst = originalPrice * (1 - input.discountPercent / 100);
  const firstSaving = originalPrice - afterFirst;
  const afterExtra = afterFirst * (1 - input.extraPercent / 100);
  const extraSaving = afterFirst - afterExtra;
  const taxAmount = afterExtra * (input.taxPercent / 100);
  const finalPrice = afterExtra + taxAmount;
  const totalSaved = originalPrice - afterExtra;
  const totalDiscountPercent =
    originalPrice > 0 ? (totalSaved / originalPrice) * 100 : 0;

  return {
    originalPrice,
    firstSaving,
    afterFirst,
    extraSaving,
    afterExtra,
    taxAmount,
    finalPrice,
    totalSaved,
    totalDiscountPercent,
  };
}
