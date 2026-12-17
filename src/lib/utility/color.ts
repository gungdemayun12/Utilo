export type RgbColor = { r: number; g: number; b: number };
export type HslColor = { h: number; s: number; l: number };

export type ColorParseResult =
  | { ok: true; hex: string; rgb: RgbColor; hsl: HslColor }
  | { ok: false; error: string };

/** Parse a CSS hex color string (#rgb, #rrggbb, #rgba, #rrggbbaa). */
export function parseHex(raw: string): ColorParseResult {
  const trimmed = raw.trim();
  const stripped = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;

  // Allow exactly 3, 4, 6, or 8 hex digits only.
  const len = stripped.length;
  if (
    !(len === 3 || len === 4 || len === 6 || len === 8) ||
    !/^[0-9A-Fa-f]+$/.test(stripped)
  ) {
    return { ok: false, error: "Format HEX tidak valid. Contoh: #3b82f6 atau #fff." };
  }

  let r: number;
  let g: number;
  let b: number;

  if (stripped.length === 3 || stripped.length === 4) {
    r = parseInt(`${stripped[0]}${stripped[0]}`, 16);
    g = parseInt(`${stripped[1]}${stripped[1]}`, 16);
    b = parseInt(`${stripped[2]}${stripped[2]}`, 16);
  } else {
    r = parseInt(stripped.slice(0, 2), 16);
    g = parseInt(stripped.slice(2, 4), 16);
    b = parseInt(stripped.slice(4, 6), 16);
  }

  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  const hsl = rgbToHsl(r, g, b);

  return { ok: true, hex, rgb: { r, g, b }, hsl };
}

export function parseRgb(
  rRaw: string,
  gRaw: string,
  bRaw: string,
): ColorParseResult {
  const r = Number(rRaw.trim());
  const g = Number(gRaw.trim());
  const b = Number(bRaw.trim());

  if (
    !Number.isInteger(r) || !Number.isInteger(g) || !Number.isInteger(b) ||
    r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255
  ) {
    return { ok: false, error: "Nilai RGB harus bilangan bulat 0 sampai 255." };
  }

  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  const hsl = rgbToHsl(r, g, b);

  return { ok: true, hex, rgb: { r, g, b }, hsl };
}

export function parseHsl(
  hRaw: string,
  sRaw: string,
  lRaw: string,
): ColorParseResult {
  const h = Number(hRaw.trim());
  const s = Number(sRaw.trim());
  const l = Number(lRaw.trim());

  if (
    !Number.isFinite(h) || !Number.isFinite(s) || !Number.isFinite(l) ||
    h < 0 || h > 360 || s < 0 || s > 100 || l < 0 || l > 100
  ) {
    return {
      ok: false,
      error: "H: 0-360, S: 0-100, L: 0-100.",
    };
  }

  const { r, g, b } = hslToRgb(h, s, l);
  const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;

  return {
    ok: true,
    hex,
    rgb: { r, g, b },
    hsl: { h: Math.round(h), s: Math.round(s), l: Math.round(l) },
  };
}

function toHex(n: number): string {
  return Math.round(n).toString(16).padStart(2, "0");
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));

    if (max === rn) {
      h = ((gn - bn) / delta) % 6;
    } else if (max === gn) {
      h = (bn - rn) / delta + 2;
    } else {
      h = (rn - gn) / delta + 4;
    }

    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb(h: number, s: number, l: number): RgbColor {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else { r = c; g = 0; b = x; }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/** Returns black or white depending on which has better contrast against the given color. */
export function contrastColor(hex: string): "#000000" | "#ffffff" {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  // Relative luminance per WCAG 2.x
  const toLinear = (c: number) => {
    const srgb = c / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return L > 0.179 ? "#000000" : "#ffffff";
}
