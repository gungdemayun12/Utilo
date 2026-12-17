import { AppError } from "../errors/AppError";
import { decodeImage } from "./decode";
import { canvasToBlob } from "./encode";

const PORTRAIT_SIZE = 480;

function loadImageElement(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new AppError("UTI-007"));
    image.src = source;
  });
}

/**
 * Memotong foto menjadi persegi di tengah, lalu menyimpannya sebagai data URL
 * JPEG kecil supaya aman disimpan sebagai draf di localStorage.
 */
export async function preparePortrait(file: File): Promise<string> {
  const decoded = await decodeImage(file);

  try {
    const side = Math.min(decoded.width, decoded.height);
    const sourceX = (decoded.width - side) / 2;
    const sourceY = (decoded.height - side) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = PORTRAIT_SIZE;
    canvas.height = PORTRAIT_SIZE;

    const context = canvas.getContext("2d");
    if (!context) throw new AppError("UTI-016");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      decoded.source,
      sourceX,
      sourceY,
      side,
      side,
      0,
      0,
      PORTRAIT_SIZE,
      PORTRAIT_SIZE,
    );

    return canvas.toDataURL("image/jpeg", 0.86);
  } finally {
    decoded.close();
  }
}

/**
 * Mengubah potret persegi menjadi PNG transparan berbentuk lingkaran.
 * Hasilnya dipakai langsung oleh mesin PDF.
 */
export async function portraitToCirclePng(
  dataUrl: string,
  size = PORTRAIT_SIZE,
): Promise<Uint8Array> {
  const image = await loadImageElement(dataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (!context) throw new AppError("UTI-016");

  context.beginPath();
  context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  context.closePath();
  context.clip();
  context.drawImage(image, 0, 0, size, size);

  const blob = await canvasToBlob(canvas, "image/png");
  return new Uint8Array(await blob.arrayBuffer());
}
