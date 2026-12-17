import { AppError, mapError } from "../errors/AppError";

export type DecodedImage = {
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
  close: () => void;
};

function decodeWithImageElement(file: File): Promise<DecodedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close: () => URL.revokeObjectURL(url),
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AppError("UTI-007"));
    };

    image.src = url;
  });
}

export async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      try {
        return await decodeWithImageElement(file);
      } catch (error) {
        throw mapError(error);
      }
    }
  }

  try {
    return await decodeWithImageElement(file);
  } catch (error) {
    throw mapError(error);
  }
}

export function fitDimensions(
  width: number,
  height: number,
  maxDimension?: number,
): { width: number; height: number } {
  if (!maxDimension || maxDimension <= 0) return { width, height };
  if (width <= maxDimension && height <= maxDimension) {
    return { width, height };
  }

  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export function createCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const context = canvas.getContext("2d");
  if (!context) throw new AppError("UTI-016");
  return { canvas, context };
}

export function drawResized(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  background: string | null,
): HTMLCanvasElement {
  let stepWidth = Math.max(1, Math.round(sourceWidth));
  let stepHeight = Math.max(1, Math.round(sourceHeight));

  let working = createCanvas(stepWidth, stepHeight);
  working.context.drawImage(source, 0, 0, stepWidth, stepHeight);

  while (
    stepWidth / 2 >= targetWidth &&
    stepHeight / 2 >= targetHeight &&
    stepWidth > 32 &&
    stepHeight > 32
  ) {
    stepWidth = Math.max(1, Math.round(stepWidth / 2));
    stepHeight = Math.max(1, Math.round(stepHeight / 2));
    const next = createCanvas(stepWidth, stepHeight);
    next.context.imageSmoothingEnabled = true;
    next.context.imageSmoothingQuality = "high";
    next.context.drawImage(working.canvas, 0, 0, stepWidth, stepHeight);
    working = next;
  }

  const final = createCanvas(targetWidth, targetHeight);

  if (background) {
    final.context.fillStyle = background;
    final.context.fillRect(0, 0, final.canvas.width, final.canvas.height);
  }

  final.context.imageSmoothingEnabled = true;
  final.context.imageSmoothingQuality = "high";
  final.context.drawImage(
    working.canvas,
    0,
    0,
    Math.max(1, Math.round(targetWidth)),
    Math.max(1, Math.round(targetHeight)),
  );

  working.canvas.width = 1;
  working.canvas.height = 1;

  return final.canvas;
}
