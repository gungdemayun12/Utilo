declare module "gifenc" {
  export type GifPalette = number[][];
  export type QuantizeFormat = "rgb565" | "rgb444" | "rgba4444";

  export type QuantizeOptions = {
    format?: QuantizeFormat;
    oneBitAlpha?: boolean | number;
    clearAlpha?: boolean;
  };

  export type WriteFrameOptions = {
    transparent?: boolean;
    transparentIndex?: number;
    delay?: number;
    palette?: GifPalette | null;
    repeat?: number;
    colorDepth?: number;
    dispose?: number;
  };

  export type GIFEncoderInstance = {
    writeFrame: (
      index: Uint8Array,
      width: number,
      height: number,
      options?: WriteFrameOptions,
    ) => void;
    finish: () => void;
    bytes: () => Uint8Array;
    bytesView: () => Uint8Array;
    reset: () => void;
  };

  export function GIFEncoder(options?: {
    initialCapacity?: number;
    auto?: boolean;
  }): GIFEncoderInstance;

  export function quantize(
    rgba: Uint8Array | Uint8ClampedArray,
    maxColors: number,
    options?: QuantizeOptions,
  ): GifPalette;

  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    palette: GifPalette,
    format?: QuantizeFormat,
  ): Uint8Array;
}
