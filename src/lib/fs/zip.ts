import { tPick } from "../i18n/locale";
import type { ProgressFn } from "../types";

export type ZipEntry = {
  name: string;
  blob: Blob;
};

export async function createZip(
  entries: ZipEntry[],
  onProgress?: ProgressFn,
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  for (const entry of entries) {
    zip.file(entry.name, entry.blob);
  }

  return zip.generateAsync(
    {
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    },
    (metadata) => {
      onProgress?.({
        value: metadata.percent,
        label: tPick("Membuat ZIP...", "Creating ZIP..."),
      });
    },
  );
}
