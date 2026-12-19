import { AppError } from "../errors/AppError";
import { tPick } from "../i18n/locale";

export type DiffKind = "equal" | "add" | "remove";
export type TextDiffMode = "lines" | "words";

export type LineDiffEntry = {
  kind: DiffKind;
  oldLine: number | null;
  newLine: number | null;
  text: string;
};

export type WordDiffSegment = {
  kind: DiffKind;
  text: string;
};

export type DiffSummary = {
  added: number;
  removed: number;
  unchanged: number;
};

export type TextDiffResult =
  | {
      mode: "lines";
      entries: LineDiffEntry[];
      summary: DiffSummary;
      identical: boolean;
    }
  | {
      mode: "words";
      segments: WordDiffSegment[];
      summary: DiffSummary;
      identical: boolean;
    };

const MAX_DIFF_CHARS = 200_000;
const MAX_DIFF_TOKENS = 12_000;

type RawOp = { kind: DiffKind; value: string };

function normalizeNewlines(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

export function splitLines(text: string): string[] {
  const normalized = normalizeNewlines(text);
  if (normalized.length === 0) return [];
  const trimmed = normalized.endsWith("\n")
    ? normalized.slice(0, -1)
    : normalized;
  if (trimmed.length === 0) return [""];
  return trimmed.split("\n");
}

export function tokenizeWords(text: string): string[] {
  return normalizeNewlines(text).match(/\s+|[^\s]+/g) ?? [];
}

// Myers O((N+M)D) shortest edit script. Returns operations in source order.
function myersDiff(a: string[], b: string[]): RawOp[] {
  const n = a.length;
  const m = b.length;
  if (n === 0 && m === 0) return [];
  if (n === 0) return b.map((value) => ({ kind: "add", value }));
  if (m === 0) return a.map((value) => ({ kind: "remove", value }));

  const max = n + m;
  const offset = max;
  const size = max * 2 + 1;
  let v = new Int32Array(size);
  const trace: Int32Array[] = [];

  let foundAt = -1;
  for (let d = 0; d <= max; d += 1) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x: number;
      if (k === -d || (k !== d && v[offset + k - 1]! < v[offset + k + 1]!)) {
        x = v[offset + k + 1]!;
      } else {
        x = v[offset + k - 1]! + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[offset + k] = x;
      if (x >= n && y >= m) {
        foundAt = d;
        break;
      }
    }
    if (foundAt >= 0) break;
  }

  const ops: RawOp[] = [];
  let x = n;
  let y = m;

  for (let d = foundAt; d > 0; d -= 1) {
    const previous = trace[d]!;
    const k = x - y;
    let prevK: number;
    if (
      k === -d ||
      (k !== d &&
        previous[offset + k - 1]! < previous[offset + k + 1]!)
    ) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }
    const prevX = previous[offset + prevK]!;
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      ops.push({ kind: "equal", value: a[x - 1]! });
      x -= 1;
      y -= 1;
    }

    if (x === prevX) {
      ops.push({ kind: "add", value: b[y - 1]! });
      y -= 1;
    } else {
      ops.push({ kind: "remove", value: a[x - 1]! });
      x -= 1;
    }
  }

  while (x > 0 && y > 0) {
    ops.push({ kind: "equal", value: a[x - 1]! });
    x -= 1;
    y -= 1;
  }
  while (x > 0) {
    ops.push({ kind: "remove", value: a[x - 1]! });
    x -= 1;
  }
  while (y > 0) {
    ops.push({ kind: "add", value: b[y - 1]! });
    y -= 1;
  }

  // v is not needed after the trace is built; help GC for large inputs.
  v = new Int32Array(0);

  return ops.reverse();
}

function guardInput(left: string, right: string, tokenCount: number): void {
  if (left.length + right.length > MAX_DIFF_CHARS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Teks terlalu panjang untuk dibandingkan (maksimal ${MAX_DIFF_CHARS.toLocaleString("id-ID")} karakter total).`,
        `Text is too long to compare (maximum ${MAX_DIFF_CHARS.toLocaleString("en-US")} characters total).`,
      ),
    );
  }
  if (tokenCount > MAX_DIFF_TOKENS) {
    throw new AppError(
      "UTI-001",
      tPick(
        `Terlalu banyak bagian untuk dibandingkan (maksimal ${MAX_DIFF_TOKENS.toLocaleString("id-ID")} potongan).`,
        `Too many pieces to compare (maximum ${MAX_DIFF_TOKENS.toLocaleString("en-US")} tokens).`,
      ),
    );
  }
}

export function diffLines(left: string, right: string): Extract<TextDiffResult, { mode: "lines" }> {
  const a = splitLines(left);
  const b = splitLines(right);
  guardInput(left, right, a.length + b.length);

  const ops = myersDiff(a, b);
  const entries: LineDiffEntry[] = [];
  let oldLine = 0;
  let newLine = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  for (const op of ops) {
    if (op.kind === "equal") {
      oldLine += 1;
      newLine += 1;
      unchanged += 1;
      entries.push({
        kind: "equal",
        oldLine,
        newLine,
        text: op.value,
      });
    } else if (op.kind === "remove") {
      oldLine += 1;
      removed += 1;
      entries.push({
        kind: "remove",
        oldLine,
        newLine: null,
        text: op.value,
      });
    } else {
      newLine += 1;
      added += 1;
      entries.push({
        kind: "add",
        oldLine: null,
        newLine,
        text: op.value,
      });
    }
  }

  return {
    mode: "lines",
    entries,
    summary: { added, removed, unchanged },
    identical: left === right && added === 0 && removed === 0,
  };
}

export function diffWords(left: string, right: string): Extract<TextDiffResult, { mode: "words" }> {
  const a = tokenizeWords(left);
  const b = tokenizeWords(right);
  guardInput(left, right, a.length + b.length);

  const ops = myersDiff(a, b);
  const segments: WordDiffSegment[] = [];
  let added = 0;
  let removed = 0;
  let unchanged = 0;

  for (const op of ops) {
    const isSpace = /^\s+$/.test(op.value);
    if (op.kind === "add" && !isSpace) added += 1;
    else if (op.kind === "remove" && !isSpace) removed += 1;
    else if (op.kind === "equal" && !isSpace) unchanged += 1;

    const last = segments[segments.length - 1];
    if (last && last.kind === op.kind) {
      last.text += op.value;
    } else {
      segments.push({ kind: op.kind, text: op.value });
    }
  }

  return {
    mode: "words",
    segments,
    summary: { added, removed, unchanged },
    identical: added === 0 && removed === 0,
  };
}

export function diffText(
  left: string,
  right: string,
  mode: TextDiffMode,
): TextDiffResult {
  return mode === "lines" ? diffLines(left, right) : diffWords(left, right);
}
