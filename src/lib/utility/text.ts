export const MAX_TEXT_CHARS = 100_000;

export type WordCountResult = {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingMinutes: number;
};

export function countText(input: string): WordCountResult {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, "").length;

  const words =
    input.trim().length === 0 ? 0 : input.trim().split(/\s+/).length;

  // Sentence boundaries: ., !, ? followed by whitespace or end, also handle
  // ellipsis (...) as one sentence boundary.
  const sentences =
    input.trim().length === 0
      ? 0
      : (input.match(/[.!?]+(\s|$)/g) ?? []).length || 1;

  const paragraphs =
    input.trim().length === 0
      ? 0
      : input
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter((p) => p.length > 0).length;

  const lines =
    input.length === 0
      ? 0
      : input.split("\n").length;

  // Average reading speed: 238 words/minute
  const readingMinutes = words > 0 ? Math.ceil(words / 238) : 0;

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
  };
}

export type CaseFormat =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab";

export function convertCase(input: string, format: CaseFormat): string {
  if (input.trim() === "") return input;

  switch (format) {
    case "upper":
      return input.toUpperCase();

    case "lower":
      return input.toLowerCase();

    case "title":
      return input.replace(/\b\w/g, (char) => char.toUpperCase());

    case "sentence":
      return input
        .toLowerCase()
        .replace(/(^|\.\s+|!\s+|\?\s+)(\w)/g, (_, sep, char) =>
          `${sep}${char.toUpperCase()}`,
        );

    case "camel": {
      const words = tokenizeWords(input);
      return words
        .map((w, i) =>
          i === 0
            ? w.toLowerCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
        )
        .join("");
    }

    case "pascal": {
      const words = tokenizeWords(input);
      return words
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join("");
    }

    case "snake": {
      const words = tokenizeWords(input);
      return words.map((w) => w.toLowerCase()).join("_");
    }

    case "kebab": {
      const words = tokenizeWords(input);
      return words.map((w) => w.toLowerCase()).join("-");
    }

    default:
      return input;
  }
}

function tokenizeWords(input: string): string[] {
  // Split on whitespace, underscores, hyphens, and camelCase boundaries.
  return input
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[\s_-]+/)
    .filter((w) => w.length > 0);
}
