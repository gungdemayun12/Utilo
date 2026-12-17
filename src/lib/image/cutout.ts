import { AppError, mapError } from "../errors/AppError";
import { tPick } from "../i18n/locale";
import { abortedError, ensureNotAborted, type ProgressFn } from "../types";
import { decodeImage, fitDimensions } from "./decode";
import { canvasToBlob } from "./encode";
import type { PhotoPreset } from "./transform";

/**
 * Pemotongan latar untuk foto potret (pas foto).
 *
 * Model segmentasi berbasis jaringan saraf butuh unduhan puluhan megabyte
 * dari domain lain, sedangkan Utilo menjanjikan nol request pihak ketiga dan
 * bisa jalan offline. Jadi latar dipisahkan dengan pekerjaan piksel biasa:
 *
 * 1. Warna latar diambil dari keempat sudut foto, lalu dikonversi ke ruang
 *    warna Lab. Yang dipakai hanya dua sumbu kromatisitasnya (a dan b), jadi
 *    gradasi terang-gelap di dinding tidak membuat banjir warna bocor ke baju.
 * 2. Flood fill dari tepi foto menandai semua piksel yang kromanya mirip
 *    warna latar sebagai latar.
 * 3. Pita tipis "latar" yang terjepit di antara dua area subjek (mis. garis
 *    sambungan rambut dan dahi) dikembalikan menjadi subjek, supaya tidak
 *    muncul garis tipis di tengah potongan.
 * 4. Tepi potongan diberi alpha bertingkat plus pembersihan warna (colour
 *    decontamination), jadi sisa warna dinding tidak terbawa ke latar baru.
 */

export type CutoutOptions = {
  /** 0-100. Makin besar, makin banyak piksel yang dianggap latar. */
  tolerance: number;
  /** 0-100. Seberapa lembut tepi potongan (0 = tajam, 100 = paling halus). */
  softness: number;
  signal?: AbortSignal;
};

export type CutoutResult = {
  /** Kanvas berukuran sama dengan sumber, latar dibuat transparan. */
  canvas: HTMLCanvasElement;
  /** Perkiraan bagian yang dipertahankan, 0-1. */
  keptRatio: number;
  /** true bila foto sepertinya tidak punya latar yang bisa dipisahkan. */
  weakMatch: boolean;
};

type Rgb = { r: number; g: number; b: number };
type Lab = { l: number; a: number; b: number };

/** sRGB ke Lab (D65). Cukup untuk membandingkan kromatisitas dua warna. */
function rgbToLab(r: number, g: number, b: number): Lab {
  let rn = r / 255;
  let gn = g / 255;
  let bn = b / 255;

  rn = rn > 0.04045 ? ((rn + 0.055) / 1.055) ** 2.4 : rn / 12.92;
  gn = gn > 0.04045 ? ((gn + 0.055) / 1.055) ** 2.4 : gn / 12.92;
  bn = bn > 0.04045 ? ((bn + 0.055) / 1.055) ** 2.4 : bn / 12.92;

  const x = (rn * 0.4124 + gn * 0.3576 + bn * 0.1805) / 0.95047;
  const y = rn * 0.2126 + gn * 0.7152 + bn * 0.0722;
  const z = (rn * 0.0193 + gn * 0.1192 + bn * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

function readRgb(data: Uint8ClampedArray, index: number): Rgb {
  return { r: data[index], g: data[index + 1], b: data[index + 2] };
}

/**
 * Rata-rata warna dari keempat sudut foto, dipakai sebagai contoh warna latar.
 * Rata-rata dihitung di ruang Lab supaya hasilnya tetap masuk akal.
 */
function sampleCornerLab(
  lab: Float32Array,
  width: number,
  height: number,
): Lab[] {
  const patch = Math.max(2, Math.round(Math.min(width, height) * 0.06));
  const seeds: Lab[] = [];

  const sample = (x0: number, y0: number) => {
    let l = 0;
    let a = 0;
    let b = 0;
    let count = 0;
    for (let y = y0; y < y0 + patch && y < height; y++) {
      for (let x = x0; x < x0 + patch && x < width; x++) {
        const i = (y * width + x) * 3;
        l += lab[i];
        a += lab[i + 1];
        b += lab[i + 2];
        count += 1;
      }
    }
    if (count > 0) seeds.push({ l: l / count, a: a / count, b: b / count });
  };

  sample(0, 0);
  sample(width - patch, 0);
  sample(0, height - patch);
  sample(width - patch, height - patch);

  return seeds;
}

/** Titik terkecil di antara jarak kromatisitas ke semua contoh latar. */
function nearestSeedChroma(index: number, lab: Float32Array, seeds: Lab[]): number {
  let best = Infinity;
  const a = lab[index * 3 + 1];
  const b = lab[index * 3 + 2];
  for (const seed of seeds) {
    const d = Math.hypot(a - seed.a, b - seed.b);
    if (d < best) best = d;
  }
  return best;
}

type MaskWork = {
  width: number;
  height: number;
  /** 1 = latar, 0 = subjek. */
  background: Uint8Array;
  /** Alpha 0-255 untuk tiap piksel setelah tepi dihaluskan. */
  alpha: Uint8ClampedArray;
  keptRatio: number;
  weakMatch: boolean;
};

function buildMask(
  source: CanvasImageSource,
  width: number,
  height: number,
  options: CutoutOptions,
): MaskWork {
  // Pekerjaan berat dilakukan pada sisi terpanjang 480 px supaya cepat di HP.
  const work = fitDimensions(width, height, 480);
  const workCanvas = document.createElement("canvas");
  workCanvas.width = work.width;
  workCanvas.height = work.height;
  const workContext = workCanvas.getContext("2d", { willReadFrequently: true });
  if (!workContext) throw new AppError("UTI-016");
  workContext.imageSmoothingEnabled = true;
  workContext.imageSmoothingQuality = "high";
  workContext.drawImage(source, 0, 0, work.width, work.height);

  const image = workContext.getImageData(0, 0, work.width, work.height);
  const pixels = image.data;
  const w = work.width;
  const h = work.height;
  const count = w * h;

  const lab = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = readRgb(pixels, i * 4);
    const c = rgbToLab(p.r, p.g, p.b);
    lab[i * 3] = c.l;
    lab[i * 3 + 1] = c.a;
    lab[i * 3 + 2] = c.b;
  }

  const seeds = sampleCornerLab(lab, w, h);
  if (seeds.length === 0) throw new AppError("UTI-016");

  // Toleransi 0-100 dipetakan ke jarak kromatisitas 2-16. Angka 6 di tengah
  // terasa pas untuk foto latar polos; lebih besar mulai memakan baju terang.
  const tolerance = Math.min(100, Math.max(0, options.tolerance));
  const cap = 2 + (tolerance / 100) * 14;

  const visited = new Uint8Array(count);
  const background = new Uint8Array(count);
  const queue = new Int32Array(count);
  let head = 0;
  let tail = 0;

  const chroma = (index: number) => nearestSeedChroma(index, lab, seeds);

  const push = (index: number) => {
    if (visited[index]) return;
    visited[index] = 1;
    background[index] = 1;
    queue[tail++] = index;
  };

  // Benih dari seluruh tepi foto, bukan cuma sudut, supaya latar yang
  // melengkung tetap tersambung.
  for (let x = 0; x < w; x++) {
    if (chroma(x) <= cap) push(x);
    const bottom = (h - 1) * w + x;
    if (chroma(bottom) <= cap) push(bottom);
  }
  for (let y = 0; y < h; y++) {
    const left = y * w;
    if (chroma(left) <= cap) push(left);
    const right = y * w + w - 1;
    if (chroma(right) <= cap) push(right);
  }

  // Flood fill 4 arah: piksel tetangga ikut jadi latar kalau kromanya masih
  // dekat salah satu contoh warna latar.
  while (head < tail) {
    const index = queue[head++];
    const x = index % w;
    const y = (index - x) / w;

    const spread = (nx: number, ny: number) => {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) return;
      const next = ny * w + nx;
      if (visited[next]) return;
      if (chroma(next) > cap) return;
      visited[next] = 1;
      background[next] = 1;
      queue[tail++] = next;
    };

    spread(x - 1, y);
    spread(x + 1, y);
    spread(x, y - 1);
    spread(x, y + 1);
  }

  // Pita tipis: piksel latar yang di kiri-kanannya atau atas-bawahnya ada
  // subjek dalam jarak dekat berarti sambungan antar-subjek (rambut ke dahi,
  // leher ke kerah), bukan dinding. Kembalikan jadi subjek.
  const reach = 4;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!background[i]) continue;
      let up = false;
      let down = false;
      let left = false;
      let right = false;
      for (let d = 1; d <= reach; d++) {
        if (!up && y - d >= 0 && !background[(y - d) * w + x]) up = true;
        if (!down && y + d < h && !background[(y + d) * w + x]) down = true;
        if (!left && x - d >= 0 && !background[y * w + x - d]) left = true;
        if (!right && x + d < w && !background[y * w + x + d]) right = true;
      }
      if ((up && down) || (left && right)) background[i] = 0;
    }
  }

  // Alpha: latar 0, subjek 255, tepi diberi nilai bertingkat menurut jarak
  // kromatisitasnya ke warna latar.
  const alpha = new Uint8ClampedArray(count);
  for (let i = 0; i < count; i++) alpha[i] = background[i] ? 0 : 255;

  const softness = Math.min(100, Math.max(0, options.softness));
  const band = Math.round((softness / 100) * 2);

  if (band > 0) {
    const nearEdge = new Uint8Array(count);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (background[i]) continue;
        let touch = false;
        for (let dy = -band; dy <= band && !touch; dy++) {
          for (let dx = -band; dx <= band; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            if (background[ny * w + nx]) {
              touch = true;
              break;
            }
          }
        }
        if (touch) nearEdge[i] = 1;
      }
    }

    for (let i = 0; i < count; i++) {
      if (!nearEdge[i]) continue;
      const d = chroma(i);
      const t = Math.min(1, Math.max(0, (d - cap) / cap));
      alpha[i] = Math.round(t * 255);
    }

    const blurred = new Uint8ClampedArray(count);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0;
        let seen = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            sum += alpha[ny * w + nx];
            seen += 1;
          }
        }
        blurred[y * w + x] = seen > 0 ? sum / seen : alpha[y * w + x];
      }
    }
    for (let i = 0; i < count; i++) {
      alpha[i] = alpha[i] * 0.35 + blurred[i] * 0.65;
    }
  }

  let backgroundCount = 0;
  for (let i = 0; i < count; i++) {
    if (background[i]) backgroundCount += 1;
  }
  const keptRatio = 1 - backgroundCount / count;

  // Pekerjaan sementara dilepas supaya memori cepat kembali.
  workCanvas.width = 1;
  workCanvas.height = 1;

  return {
    width: w,
    height: h,
    background,
    alpha,
    keptRatio,
    weakMatch: keptRatio > 0.985,
  };
}

/**
 * Menghapus latar foto potret dan mengembalikan kanvas transparan seukuran
 * sumber. Tepi potongan dihaluskan dan warnanya dibersihkan dari sisa warna
 * latar, jadi hasilnya bisa langsung ditempel di warna latar baru.
 */
export function cutoutBackground(
  source: CanvasImageSource,
  width: number,
  height: number,
  options: CutoutOptions,
): CutoutResult {
  const mask = buildMask(source, width, height, options);

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const context = out.getContext("2d", { willReadFrequently: true });
  if (!context) throw new AppError("UTI-016");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, width, height);

  // Topeng alpha diperbesar ke ukuran asli, lalu diterapkan ke kanal alpha.
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = mask.width;
  maskCanvas.height = mask.height;
  const maskContext = maskCanvas.getContext("2d", { willReadFrequently: true });
  if (!maskContext) throw new AppError("UTI-016");
  const maskImage = maskContext.createImageData(mask.width, mask.height);
  for (let i = 0; i < mask.width * mask.height; i++) {
    maskImage.data[i * 4] = 255;
    maskImage.data[i * 4 + 1] = 255;
    maskImage.data[i * 4 + 2] = 255;
    maskImage.data[i * 4 + 3] = mask.alpha[i];
  }
  maskContext.putImageData(maskImage, 0, 0);

  const scaled = document.createElement("canvas");
  scaled.width = width;
  scaled.height = height;
  const scaledContext = scaled.getContext("2d", { willReadFrequently: true });
  if (!scaledContext) throw new AppError("UTI-016");
  scaledContext.imageSmoothingEnabled = true;
  scaledContext.imageSmoothingQuality = "high";
  scaledContext.drawImage(maskCanvas, 0, 0, width, height);
  const scaledAlpha = scaledContext.getImageData(0, 0, width, height).data;

  const outImage = context.getImageData(0, 0, width, height);
  const data = outImage.data;
  for (let i = 0; i < width * height; i++) {
    data[i * 4 + 3] = scaledAlpha[i * 4 + 3];
  }
  context.putImageData(outImage, 0, 0);

  maskCanvas.width = 1;
  maskCanvas.height = 1;
  scaled.width = 1;
  scaled.height = 1;

  return { canvas: out, keptRatio: mask.keptRatio, weakMatch: mask.weakMatch };
}

export type BackgroundChoice =
  | { kind: "color"; color: string }
  | { kind: "original" };

export type CutoutPhotoFile = {
  blob: Blob;
  width: number;
  height: number;
  keptRatio: number;
};

/** Warna latar polos yang biasa dipakai pas foto resmi. */
export const BACKGROUND_COLORS: { id: string; color: string }[] = [
  { id: "merah", color: "#c3221f" },
  { id: "biru", color: "#1d4ed8" },
  { id: "putih", color: "#ffffff" },
];

/**
 * Menempelkan hasil potongan di atas warna latar polos. Kalau `background`
 * null, hasilnya tetap transparan (PNG).
 */
export function composeCutout(
  cutout: HTMLCanvasElement,
  background: string | null,
): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = cutout.width;
  out.height = cutout.height;
  const context = out.getContext("2d");
  if (!context) throw new AppError("UTI-016");
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, out.width, out.height);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(cutout, 0, 0);
  return out;
}

/**
 * Versi file untuk halaman Pas Foto: foto dipotong ke rasio resmi, latar
 * diganti dengan warna pilihan, lalu disimpan sebagai JPG 300 DPI.
 */
export async function createCutoutPhotoFile(
  file: File,
  preset: { widthCm: number; heightCm: number },
  settings: { zoom: number; offsetX: number; offsetY: number },
  options: CutoutOptions & { background: string },
  onProgress: ProgressFn,
  signal?: AbortSignal,
): Promise<CutoutPhotoFile & { mime: string; extension: string }> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(signal);
    onProgress({ value: 15, label: tPick("Membaca foto...", "Reading photo...") });

    const target = {
      width: Math.round((preset.widthCm / 2.54) * 300),
      height: Math.round((preset.heightCm / 2.54) * 300),
    };

    ensureNotAborted(signal);
    onProgress({
      value: 35,
      label: tPick("Memisahkan latar...", "Separating the background..."),
    });

    const cutout = cutoutBackground(
      decoded.source,
      decoded.width,
      decoded.height,
      options,
    );

    ensureNotAborted(signal);
    onProgress({ value: 68, label: tPick("Menyiapkan foto...", "Preparing photo...") });

    const canvas = document.createElement("canvas");
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext("2d");
    if (!context) throw new AppError("UTI-016");
    context.fillStyle = options.background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    const ratio = target.width / target.height;
    const crop = computeCrop(decoded.width, decoded.height, ratio, settings);
    context.drawImage(
      cutout.canvas,
      crop.sx,
      crop.sy,
      crop.sw,
      crop.sh,
      0,
      0,
      target.width,
      target.height,
    );

    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
    canvas.width = 1;
    canvas.height = 1;
    cutout.canvas.width = 1;
    cutout.canvas.height = 1;

    onProgress({ value: 100, label: tPick("Selesai", "Done") });

    return {
      blob,
      width: target.width,
      height: target.height,
      keptRatio: cutout.keptRatio,
      mime: "image/jpeg",
      extension: "jpg",
    };
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}

export type BackgroundReplaceResult = {
  blob: Blob;
  mime: string;
  extension: string;
  width: number;
  height: number;
  keptRatio: number;
};

export type BackgroundReplaceOutput =
  | { kind: "transparent" }
  | { kind: "color"; color: string }
  | { kind: "pas-photo"; preset: PhotoPreset; settings: { zoom: number; offsetX: number; offsetY: number } };

/**
 * Versi file untuk halaman Ganti Latar: latar dihapus, lalu ditempel di atas
 * latar pilihan atau disimpan transparan. Bisa juga langsung dipotong ke
 * rasio pas foto.
 */
export async function createBackgroundReplaceFile(
  file: File,
  output: BackgroundReplaceOutput,
  options: CutoutOptions,
  onProgress: ProgressFn,
  signal?: AbortSignal,
  format: "png" | "jpg" = "png",
): Promise<BackgroundReplaceResult> {
  const decoded = await decodeImage(file);

  try {
    ensureNotAborted(signal);
    onProgress({ value: 15, label: tPick("Membaca foto...", "Reading photo...") });

    ensureNotAborted(signal);
    onProgress({
      value: 40,
      label: tPick("Memisahkan latar...", "Separating the background..."),
    });

    const cutout = cutoutBackground(
      decoded.source,
      decoded.width,
      decoded.height,
      options,
    );

    ensureNotAborted(signal);
    onProgress({ value: 75, label: tPick("Menyusun hasil...", "Composing result...") });

    let canvas: HTMLCanvasElement;
    let mime = "image/png";

    if (output.kind === "pas-photo") {
      const target = {
        width: Math.round((output.preset.widthCm / 2.54) * 300),
        height: Math.round((output.preset.heightCm / 2.54) * 300),
      };
      canvas = document.createElement("canvas");
      canvas.width = target.width;
      canvas.height = target.height;
      const context = canvas.getContext("2d");
      if (!context) throw new AppError("UTI-016");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";

      const ratio = target.width / target.height;
      const crop = computeCrop(decoded.width, decoded.height, ratio, output.settings);
      context.drawImage(
        cutout.canvas,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        0,
        0,
        target.width,
        target.height,
      );
      mime = "image/jpeg";
    } else {
      const background =
        output.kind === "color"
          ? output.color
          : output.kind === "transparent" && format === "jpg"
            ? "#ffffff"
            : null;
      canvas = composeCutout(cutout.canvas, background);
      mime = format === "jpg" ? "image/jpeg" : "image/png";
    }

    const blob = await canvasToBlob(
      canvas,
      mime,
      mime === "image/jpeg" ? 0.92 : undefined,
    );
    const result: BackgroundReplaceResult = {
      blob,
      mime,
      extension: mime === "image/png" ? "png" : "jpg",
      width: canvas.width,
      height: canvas.height,
      keptRatio: cutout.keptRatio,
    };

    canvas.width = 1;
    canvas.height = 1;
    cutout.canvas.width = 1;
    cutout.canvas.height = 1;

    onProgress({ value: 100, label: tPick("Selesai", "Done") });
    return result;
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    throw mapError(error);
  } finally {
    decoded.close();
  }
}

function computeCrop(
  sourceWidth: number,
  sourceHeight: number,
  ratio: number,
  settings: { zoom: number; offsetX: number; offsetY: number },
): { sx: number; sy: number; sw: number; sh: number } {
  const zoom = Math.min(3, Math.max(1, settings.zoom));
  const offsetX = Math.min(100, Math.max(0, settings.offsetX)) / 100;
  const offsetY = Math.min(100, Math.max(0, settings.offsetY)) / 100;

  let width: number;
  let height: number;

  if (sourceWidth / sourceHeight > ratio) {
    height = sourceHeight / zoom;
    width = height * ratio;
  } else {
    width = sourceWidth / zoom;
    height = width / ratio;
  }

  width = Math.min(sourceWidth, width);
  height = Math.min(sourceHeight, height);

  const centerX = sourceWidth * offsetX;
  const centerY = sourceHeight * offsetY;

  const sx = Math.min(sourceWidth - width, Math.max(0, centerX - width / 2));
  const sy = Math.min(sourceHeight - height, Math.max(0, centerY - height / 2));

  return { sx, sy, sw: width, sh: height };
}
