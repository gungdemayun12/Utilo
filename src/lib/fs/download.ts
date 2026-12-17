import { tPick } from "../i18n/locale";
import { providerName } from "../format/names";

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = providerName(filename);
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

type FileShareData = {
  files: File[];
  title?: string;
  text?: string;
};

type ShareNavigator = Navigator & {
  canShare?: (data?: FileShareData) => boolean;
  share?: (data: FileShareData) => Promise<void>;
};

export function canShareFiles(blob: Blob, filename: string): boolean {
  if (typeof navigator === "undefined") return false;
  const shareNavigator = navigator as ShareNavigator;
  if (typeof shareNavigator.canShare !== "function") return false;

  try {
    const file = new File([blob], providerName(filename), {
      type: blob.type,
    });
    return shareNavigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareBlob(
  blob: Blob,
  filename: string,
  title: string,
): Promise<boolean> {
  const shareNavigator = navigator as ShareNavigator;
  if (typeof shareNavigator.share !== "function") return false;

  const file = new File([blob], providerName(filename), {
    type: blob.type,
  });

  if (shareNavigator.canShare && !shareNavigator.canShare({ files: [file] })) {
    return false;
  }

  try {
    await shareNavigator.share({
      files: [file],
      title,
      text: tPick(
        "Dibuat dengan Utilo. Gratis, tanpa akun.",
        "Made with Utilo. Free, no account needed.",
      ),
    });
    return true;
  } catch {
    return false;
  }
}
