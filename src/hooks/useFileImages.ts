import { useEffect, useState } from "react";
import type { SourceFile } from "../lib/validation/files";

function loadPreviewImage(file: File): { image: HTMLImageElement; url: string } {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";
  image.src = url;
  return { image, url };
}

export function useFileImage(
  file: File | null | undefined,
): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!file) {
      setImage(null);
      return;
    }

    let cancelled = false;
    const loaded = loadPreviewImage(file);
    loaded.image.onload = () => {
      if (!cancelled) setImage(loaded.image);
    };
    loaded.image.onerror = () => {
      if (!cancelled) setImage(null);
    };

    return () => {
      cancelled = true;
      loaded.image.onload = null;
      loaded.image.onerror = null;
      URL.revokeObjectURL(loaded.url);
    };
  }, [file]);

  return image;
}

export function useSourceImages(
  files: SourceFile[],
): Record<string, HTMLImageElement | undefined> {
  const [images, setImages] = useState<
    Record<string, HTMLImageElement | undefined>
  >({});

  useEffect(() => {
    if (files.length === 0) {
      setImages({});
      return;
    }

    let cancelled = false;
    const entries: { id: string; image: HTMLImageElement; url: string }[] = [];
    const next: Record<string, HTMLImageElement> = {};
    let pending = files.length;

    for (const file of files) {
      const loaded = loadPreviewImage(file.file);
      entries.push({ id: file.id, ...loaded });
      const finish = (success: boolean) => {
        if (success) next[file.id] = loaded.image;
        pending -= 1;
        if (!cancelled && pending === 0) setImages({ ...next });
      };
      loaded.image.onload = () => finish(true);
      loaded.image.onerror = () => finish(false);
    }

    return () => {
      cancelled = true;
      for (const entry of entries) {
        entry.image.onload = null;
        entry.image.onerror = null;
        URL.revokeObjectURL(entry.url);
      }
    };
  }, [files]);

  return images;
}
