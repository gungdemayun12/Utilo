// Unit conversion library — all conversions go through SI base units.

export type UnitCategory =
  | "length"
  | "weight"
  | "temperature"
  | "area"
  | "volume"
  | "speed"
  | "time"
  | "data";

export type UnitDef = {
  id: string;
  label: string;
  labelShort: string;
  /** Factor to convert FROM this unit TO the SI base unit. */
  toSi: number;
  /** Optional offset for affine units (temperature). Applied after toSi multiply. */
  siOffset?: number;
};

// Each category has an array of units.
// SI base: metre, kilogram, kelvin, m², m³, m/s, second, byte
export const UNIT_CATEGORIES: Record<UnitCategory, { label: string; units: UnitDef[] }> = {
  length: {
    label: "Panjang",
    units: [
      { id: "km",   label: "Kilometer",   labelShort: "km",  toSi: 1000 },
      { id: "m",    label: "Meter",        labelShort: "m",   toSi: 1 },
      { id: "cm",   label: "Sentimeter",   labelShort: "cm",  toSi: 0.01 },
      { id: "mm",   label: "Milimeter",    labelShort: "mm",  toSi: 0.001 },
      { id: "mi",   label: "Mil",          labelShort: "mi",  toSi: 1609.344 },
      { id: "yd",   label: "Yard",         labelShort: "yd",  toSi: 0.9144 },
      { id: "ft",   label: "Kaki (feet)",  labelShort: "ft",  toSi: 0.3048 },
      { id: "in",   label: "Inci (inch)",  labelShort: "in",  toSi: 0.0254 },
      { id: "nm",   label: "Nanometer",    labelShort: "nm",  toSi: 1e-9 },
    ],
  },
  weight: {
    label: "Berat / Massa",
    units: [
      { id: "t",   label: "Ton",         labelShort: "t",   toSi: 1000 },
      { id: "kg",  label: "Kilogram",    labelShort: "kg",  toSi: 1 },
      { id: "g",   label: "Gram",        labelShort: "g",   toSi: 0.001 },
      { id: "mg",  label: "Miligram",    labelShort: "mg",  toSi: 1e-6 },
      { id: "lb",  label: "Pon (pound)", labelShort: "lb",  toSi: 0.45359237 },
      { id: "oz",  label: "Ons (ounce)", labelShort: "oz",  toSi: 0.028349523125 },
    ],
  },
  temperature: {
    label: "Suhu",
    units: [
      { id: "C",  label: "Celsius",    labelShort: "°C", toSi: 1,         siOffset: 273.15 },
      { id: "K",  label: "Kelvin",     labelShort: "K",  toSi: 1,         siOffset: 0 },
      { id: "F",  label: "Fahrenheit", labelShort: "°F", toSi: 5 / 9,     siOffset: 273.15 - 32 * (5 / 9) },
      { id: "R",  label: "Rankine",    labelShort: "°R", toSi: 5 / 9,     siOffset: 0 },
    ],
  },
  area: {
    label: "Luas",
    units: [
      { id: "km2",  label: "Kilometer persegi",  labelShort: "km²",  toSi: 1e6 },
      { id: "ha",   label: "Hektar",             labelShort: "ha",   toSi: 10000 },
      { id: "m2",   label: "Meter persegi",       labelShort: "m²",   toSi: 1 },
      { id: "cm2",  label: "Sentimeter persegi",  labelShort: "cm²",  toSi: 1e-4 },
      { id: "mm2",  label: "Milimeter persegi",   labelShort: "mm²",  toSi: 1e-6 },
      { id: "mi2",  label: "Mil persegi",         labelShort: "mi²",  toSi: 2589988.11 },
      { id: "ac",   label: "Acre",                labelShort: "ac",   toSi: 4046.856 },
      { id: "ft2",  label: "Kaki persegi",        labelShort: "ft²",  toSi: 0.09290304 },
      { id: "in2",  label: "Inci persegi",        labelShort: "in²",  toSi: 0.00064516 },
    ],
  },
  volume: {
    label: "Volume",
    units: [
      { id: "m3",   label: "Meter kubik",          labelShort: "m³",   toSi: 1 },
      { id: "L",    label: "Liter",                labelShort: "L",    toSi: 0.001 },
      { id: "mL",   label: "Mililiter",            labelShort: "mL",   toSi: 1e-6 },
      { id: "cm3",  label: "Sentimeter kubik",     labelShort: "cm³",  toSi: 1e-6 },
      { id: "ft3",  label: "Kaki kubik",           labelShort: "ft³",  toSi: 0.028316847 },
      { id: "in3",  label: "Inci kubik",           labelShort: "in³",  toSi: 1.6387064e-5 },
      { id: "gal",  label: "Galon (US)",           labelShort: "gal",  toSi: 0.003785411784 },
      { id: "qt",   label: "Quart (US)",           labelShort: "qt",   toSi: 0.000946352946 },
      { id: "pt",   label: "Pint (US)",            labelShort: "pt",   toSi: 0.000473176473 },
      { id: "floz", label: "Fluid ounce (US)",     labelShort: "fl oz",toSi: 2.9573529562e-5 },
      { id: "tbsp", label: "Sendok makan",         labelShort: "tbsp", toSi: 1.4786764781e-5 },
      { id: "tsp",  label: "Sendok teh",           labelShort: "tsp",  toSi: 4.9289215938e-6 },
    ],
  },
  speed: {
    label: "Kecepatan",
    units: [
      { id: "mps",  label: "Meter per detik",   labelShort: "m/s",   toSi: 1 },
      { id: "kph",  label: "Kilometer per jam", labelShort: "km/j",  toSi: 1 / 3.6 },
      { id: "mph",  label: "Mil per jam",       labelShort: "mph",   toSi: 0.44704 },
      { id: "kt",   label: "Knot",              labelShort: "kt",    toSi: 0.514444 },
      { id: "mach", label: "Mach (udara)",      labelShort: "Mach",  toSi: 340.29 },
    ],
  },
  time: {
    label: "Waktu",
    units: [
      { id: "yr",   label: "Tahun",         labelShort: "th",   toSi: 31536000 },
      { id: "mo",   label: "Bulan (30 hari)", labelShort: "bln", toSi: 2592000 },
      { id: "wk",   label: "Minggu",         labelShort: "mgg",  toSi: 604800 },
      { id: "d",    label: "Hari",           labelShort: "hr",   toSi: 86400 },
      { id: "h",    label: "Jam",            labelShort: "jam",  toSi: 3600 },
      { id: "min",  label: "Menit",          labelShort: "mnt",  toSi: 60 },
      { id: "s",    label: "Detik",          labelShort: "dtk",  toSi: 1 },
      { id: "ms",   label: "Milidetik",      labelShort: "ms",   toSi: 0.001 },
    ],
  },
  data: {
    label: "Data Digital",
    units: [
      { id: "TB",   label: "Terabyte",    labelShort: "TB",   toSi: 1e12 },
      { id: "GB",   label: "Gigabyte",    labelShort: "GB",   toSi: 1e9 },
      { id: "MB",   label: "Megabyte",    labelShort: "MB",   toSi: 1e6 },
      { id: "KB",   label: "Kilobyte",    labelShort: "KB",   toSi: 1e3 },
      { id: "B",    label: "Byte",        labelShort: "B",    toSi: 1 },
      { id: "Tbit", label: "Terabit",     labelShort: "Tbit", toSi: 1e12 / 8 },
      { id: "Gbit", label: "Gigabit",     labelShort: "Gbit", toSi: 1e9 / 8 },
      { id: "Mbit", label: "Megabit",     labelShort: "Mbit", toSi: 1e6 / 8 },
      { id: "Kbit", label: "Kilobit",     labelShort: "Kbit", toSi: 1e3 / 8 },
    ],
  },
};

export type ConvertResult =
  | { ok: true; value: number; formatted: string }
  | { ok: false; error: string };

export function convertUnit(
  inputRaw: string,
  fromId: string,
  toId: string,
  category: UnitCategory,
): ConvertResult {
  const trimmed = inputRaw.trim();
  if (trimmed === "") return { ok: false, error: "Masukkan nilai yang ingin dikonversi." };

  const num = Number(trimmed.replace(",", "."));
  if (!Number.isFinite(num)) {
    return { ok: false, error: "Masukkan angka yang valid." };
  }

  const units = UNIT_CATEGORIES[category].units;
  const from = units.find((u) => u.id === fromId);
  const to = units.find((u) => u.id === toId);

  if (!from || !to) return { ok: false, error: "Satuan tidak ditemukan." };

  let si: number;

  if (category === "temperature") {
    // affine conversion: si = num * toSi + siOffset
    si = num * from.toSi + (from.siOffset ?? 0);
  } else {
    si = num * from.toSi;
  }

  let result: number;
  if (category === "temperature") {
    result = (si - (to.siOffset ?? 0)) / to.toSi;
  } else {
    result = si / to.toSi;
  }

  if (!Number.isFinite(result)) {
    return { ok: false, error: "Hasil konversi tidak valid." };
  }

  const formatted = formatResult(result);
  return { ok: true, value: result, formatted };
}

function formatResult(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 1e15 || (abs < 1e-6 && abs > 0)) {
    return value.toExponential(6);
  }
  // Show up to 10 significant digits, trim trailing zeros.
  const digits = abs >= 1 ? Math.min(6, Math.max(0, 10 - Math.floor(Math.log10(abs)) - 1)) : 10;
  return parseFloat(value.toFixed(digits)).toString();
}

/** Returns all conversions from one value for display in a "results table". */
export function convertToAll(
  inputRaw: string,
  fromId: string,
  category: UnitCategory,
): Array<{ unit: UnitDef; result: ConvertResult }> {
  const units = UNIT_CATEGORIES[category].units;
  return units.map((unit) => ({
    unit,
    result: convertUnit(inputRaw, fromId, unit.id, category),
  }));
}

export const DEFAULT_FROM: Record<UnitCategory, string> = {
  length: "m",
  weight: "kg",
  temperature: "C",
  area: "m2",
  volume: "L",
  speed: "kph",
  time: "h",
  data: "MB",
};

export const DEFAULT_TO: Record<UnitCategory, string> = {
  length: "cm",
  weight: "g",
  temperature: "F",
  area: "cm2",
  volume: "mL",
  speed: "mps",
  time: "min",
  data: "KB",
};
