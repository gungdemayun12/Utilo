export type CleanSort = "none" | "asc" | "desc";

export type CleanTextOptions = {
  removeDuplicates: boolean;
  removeBlankLines: boolean;
  collapseSpaces: boolean;
  trimLines: boolean;
  removeInvisible: boolean;
  sort: CleanSort;
};

export type CleanTextStats = {
  linesBefore: number;
  linesAfter: number;
  duplicatesRemoved: number;
  blankRemoved: number;
  invisibleRemoved: number;
  charactersBefore: number;
  charactersAfter: number;
};

export type CleanTextResult = {
  text: string;
  stats: CleanTextStats;
};

// Zero-width characters, bidi controls, BOM, soft hyphen, and C0/C1 controls
// except for tab (0x09), line feed (0x0A), and carriage return (0x0D).
// eslint-disable-next-line no-control-regex
const INVISIBLE_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/g;
const UNICODE_SPACES = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;
const HORIZONTAL_RUN = /[ \t]+/g;

const collator = new Intl.Collator("id", {
  numeric: true,
  sensitivity: "base",
});

export function cleanText(
  input: string,
  options: CleanTextOptions,
): CleanTextResult {
  const normalized = input.replace(/\r\n?/g, "\n");

  if (normalized.length === 0) {
    return {
      text: "",
      stats: {
        linesBefore: 0,
        linesAfter: 0,
        duplicatesRemoved: 0,
        blankRemoved: 0,
        invisibleRemoved: 0,
        charactersBefore: input.length,
        charactersAfter: 0,
      },
    };
  }

  let working = normalized;
  let invisibleRemoved = 0;

  if (options.removeInvisible) {
    invisibleRemoved = (working.match(INVISIBLE_CHARS) ?? []).length;
    working = working.replace(INVISIBLE_CHARS, "").replace(UNICODE_SPACES, " ");
  }

  const rawLines = working.split("\n");
  const linesBefore = rawLines.length;

  let lines = rawLines.map((line) => {
    let next = line;
    if (options.collapseSpaces) {
      next = next.replace(HORIZONTAL_RUN, " ");
    }
    if (options.trimLines) {
      next = next.trim();
    }
    return next;
  });

  let blankRemoved = 0;
  if (options.removeBlankLines) {
    const kept = lines.filter((line) => line.trim() !== "");
    blankRemoved = lines.length - kept.length;
    lines = kept;
  }

  let duplicatesRemoved = 0;
  if (options.removeDuplicates) {
    const seen = new Set<string>();
    const kept: string[] = [];
    for (const line of lines) {
      const key = options.trimLines ? line.trim() : line;
      if (seen.has(key)) {
        duplicatesRemoved += 1;
        continue;
      }
      seen.add(key);
      kept.push(line);
    }
    lines = kept;
  }

  if (options.sort !== "none") {
    const direction = options.sort === "asc" ? 1 : -1;
    lines = [...lines].sort((a, b) => direction * collator.compare(a, b));
  }

  const output = lines.join("\n");

  return {
    text: output,
    stats: {
      linesBefore,
      linesAfter: lines.length,
      duplicatesRemoved,
      blankRemoved,
      invisibleRemoved,
      charactersBefore: input.length,
      charactersAfter: output.length,
    },
  };
}
