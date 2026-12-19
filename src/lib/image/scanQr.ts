import jsQR from "jsqr";
import { AppError, mapError } from "../errors/AppError";
import { abortedError, ensureNotAborted } from "../types";
import { createCanvas, decodeImage, fitDimensions } from "./decode";

export type QrPoint = { x: number; y: number };

export type QrScanLocation = {
  topLeft: QrPoint;
  topRight: QrPoint;
  bottomLeft: QrPoint;
  bottomRight: QrPoint;
};

export type QrScanResult = {
  text: string;
  binaryData: number[];
  version: number;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  location: QrScanLocation;
};

export type QrScanOptions = {
  signal?: AbortSignal;
};

type Size = { width: number; height: number };

function buildCandidates(width: number, height: number): Size[] {
  const maxSide = Math.max(width, height);
  const candidates: Size[] = [];
  const seen = new Set<string>();

  function push(candidateWidth: number, candidateHeight: number): void {
    const w = Math.max(1, Math.round(candidateWidth));
    const h = Math.max(1, Math.round(candidateHeight));
    if (w * h > 16_000_000) return;
    const key = `${w}x${h}`;
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push({ width: w, height: h });
  }

  if (maxSide > 1600) {
    const fitted = fitDimensions(width, height, 1600);
    push(fitted.width, fitted.height);
  } else {
    push(width, height);
  }

  if (maxSide > 2600) {
    const fitted = fitDimensions(width, height, 2600);
    push(fitted.width, fitted.height);
  } else if (maxSide > 1600) {
    push(width, height);
  }

  if (maxSide < 600) {
    push(width * 2, height * 2);
  }
  if (maxSide < 300) {
    push(width * 4, height * 4);
  }

  return candidates;
}

function renderPass(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): ImageData {
  const { canvas, context } = createCanvas(targetWidth, targetHeight);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  canvas.width = 1;
  canvas.height = 1;
  return imageData;
}

export async function scanQrImage(
  file: File,
  options: QrScanOptions = {},
): Promise<QrScanResult> {
  const { signal } = options;
  try {
    ensureNotAborted(signal);
    const decoded = await decodeImage(file);
    try {
      ensureNotAborted(signal);
      const originalWidth = decoded.width;
      const originalHeight = decoded.height;
      const candidates = buildCandidates(originalWidth, originalHeight);

      for (const size of candidates) {
        ensureNotAborted(signal);
        const imageData = renderPass(
          decoded.source,
          originalWidth,
          originalHeight,
          size.width,
          size.height,
        );
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth",
        });
        if (code) {
          const location = code.location;
          return {
            text: code.data,
            binaryData: Array.from(code.binaryData),
            version: code.version,
            width: imageData.width,
            height: imageData.height,
            originalWidth,
            originalHeight,
            location: {
              topLeft: location.topLeftCorner,
              topRight: location.topRightCorner,
              bottomRight: location.bottomRightCorner,
              bottomLeft: location.bottomLeftCorner,
            },
          };
        }
      }

      throw new AppError("UTI-021");
    } finally {
      decoded.close();
    }
  } catch (error) {
    if (signal?.aborted) throw abortedError();
    if (error instanceof AppError) throw error;
    throw mapError(error);
  }
}
