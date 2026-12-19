import { ArrowLeftRight, Check, GitCompareArrows } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  Fieldset,
  RadioChips,
  controlClass,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import {
  diffText,
  type TextDiffMode,
  type TextDiffResult,
} from "../../lib/utility/textDiff";
import { MAX_TEXT_CHARS } from "../../lib/utility/text";

const SAMPLE_LEFT = `Rencana rapat minggu ini
- Bahas anggaran kuartal
- Siapkan laporan penjualan
- Evaluasi jadwal rilis`;

const SAMPLE_RIGHT = `Rencana rapat minggu ini
- Bahas anggaran kuartal
- Siapkan laporan penjualan bulanan
- Tambahkan demo produk
- Evaluasi jadwal rilis`;

type Evaluation = {
  result: TextDiffResult | null;
  error: string | null;
};

function LineView({
  result,
  t,
}: {
  result: Extract<TextDiffResult, { mode: "lines" }>;
  t: (id: string, en: string) => string;
}) {
  return (
    <ol
      className="divide-y divide-paper-200 overflow-hidden rounded-card border border-paper-200 font-mono text-xs"
      aria-label={t("Perbedaan per baris", "Line-by-line differences")}
    >
      {result.entries.map((entry, index) => {
        const tone =
          entry.kind === "add"
            ? "bg-success-50"
            : entry.kind === "remove"
              ? "bg-danger-50"
              : "bg-surface";
        const marker =
          entry.kind === "add" ? "+" : entry.kind === "remove" ? "-" : " ";
        const markerTone =
          entry.kind === "add"
            ? "text-success-500"
            : entry.kind === "remove"
              ? "text-danger-500"
              : "text-paper-500";
        return (
          <li
            key={`${index}-${entry.kind}`}
            className={`flex items-start ${tone}`}
          >
            <span
              aria-hidden="true"
              className={`num w-10 shrink-0 select-none border-r border-paper-200 px-2 py-1 text-right text-[11px] text-paper-500`}
            >
              {entry.oldLine ?? ""}
            </span>
            <span
              aria-hidden="true"
              className="num w-10 shrink-0 select-none border-r border-paper-200 px-2 py-1 text-right text-[11px] text-paper-500"
            >
              {entry.newLine ?? ""}
            </span>
            <span
              aria-hidden="true"
              className={`w-6 shrink-0 select-none px-1.5 py-1 text-center font-semibold ${markerTone}`}
            >
              {marker}
            </span>
            <span className="sr-only">
              {entry.kind === "add"
                ? t("Ditambah", "Added")
                : entry.kind === "remove"
                  ? t("Dihapus", "Removed")
                  : t("Sama", "Unchanged")}
              :{" "}
            </span>
            <span className="min-w-0 flex-1 whitespace-pre-wrap break-words px-2 py-1 text-paper-900">
              {entry.text || " "}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function WordView({
  result,
  t,
}: {
  result: Extract<TextDiffResult, { mode: "words" }>;
  t: (id: string, en: string) => string;
}) {
  return (
    <div className="rounded-card border border-paper-200 bg-surface p-4">
      <p
        className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed text-paper-800"
        aria-label={t("Perbedaan per kata", "Word-by-word differences")}
      >
        {result.segments.map((segment, index) => {
          if (segment.kind === "add") {
            return (
              <ins
                key={index}
                className="rounded-[2px] bg-success-50 text-paper-900 underline decoration-success-500 decoration-2 underline-offset-2"
              >
                <span className="sr-only">{t("Ditambah: ", "Added: ")}</span>
                {segment.text}
                <span className="sr-only"> {t("selesai", "end")}</span>
              </ins>
            );
          }
          if (segment.kind === "remove") {
            return (
              <del
                key={index}
                className="rounded-[2px] bg-danger-50 text-paper-900 line-through decoration-danger-500 decoration-2"
              >
                <span className="sr-only">{t("Dihapus: ", "Removed: ")}</span>
                {segment.text}
                <span className="sr-only"> {t("selesai", "end")}</span>
              </del>
            );
          }
          return <span key={index}>{segment.text}</span>;
        })}
      </p>
    </div>
  );
}

export function CompareTextPage() {
  const { locale, t } = useLocale();
  const tool = getTool("compare-text", locale);

  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [mode, setMode] = useStoredState<TextDiffMode>(
    "utilo:compare:mode",
    "lines",
  );
  const [copied, setCopied] = useState(false);

  const totalChars = left.length + right.length;
  const tooLong = totalChars > MAX_TEXT_CHARS * 2;
  const hasInput = left.length > 0 || right.length > 0;

  const evaluation = useMemo<Evaluation>(() => {
    if (left === "" && right === "") {
      return { result: null, error: null };
    }
    try {
      return { result: diffText(left, right, mode), error: null };
    } catch (error) {
      return {
        result: null,
        error:
          error instanceof Error
            ? error.message
            : t("Teks tidak bisa dibandingkan.", "The text could not be compared."),
      };
    }
  }, [left, right, mode, t]);

  const unitLabel =
    mode === "lines"
      ? t("baris", "lines")
      : t("kata", "words");

  async function handleCopySummary() {
    if (!evaluation.result) return;
    const { summary, identical } = evaluation.result;
    const text = identical
      ? t(
          `Kedua teks sama (${formatCount(summary.unchanged)} ${unitLabel} sama).`,
          `Both texts are identical (${formatCount(summary.unchanged)} unchanged ${unitLabel}).`,
        )
      : t(
          `Ditambah: ${formatCount(summary.added)} ${unitLabel}. Dihapus: ${formatCount(summary.removed)} ${unitLabel}. Sama: ${formatCount(summary.unchanged)} ${unitLabel}.`,
          `Added: ${formatCount(summary.added)} ${unitLabel}. Removed: ${formatCount(summary.removed)} ${unitLabel}. Unchanged: ${formatCount(summary.unchanged)} ${unitLabel}.`,
        );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  function handleSwap() {
    setLeft(right);
    setRight(left);
  }

  function handleClear() {
    setLeft("");
    setRight("");
  }

  const result = evaluation.result;

  const summaryItems = [
    {
      label: t("Mode", "Mode"),
      value: mode === "lines" ? t("Per baris", "By line") : t("Per kata", "By word"),
    },
    {
      label: t("Ditambah", "Added"),
      value: result ? formatCount(result.summary.added) : "-",
    },
    {
      label: t("Dihapus", "Removed"),
      value: result ? formatCount(result.summary.removed) : "-",
    },
    {
      label: t("Sama", "Unchanged"),
      value: result ? formatCount(result.summary.unchanged) : "-",
    },
    {
      label: t("Karakter", "Characters"),
      value: `${formatCount(left.length)} / ${formatCount(right.length)}`,
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-paper-900">
                  {t("Dua teks untuk dibandingkan", "Two texts to compare")}
                </h2>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setLeft(SAMPLE_LEFT);
                      setRight(SAMPLE_RIGHT);
                    }}
                  >
                    {t("Contoh", "Sample")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSwap}
                    disabled={left.length === 0 && right.length === 0}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("Tukar", "Swap")}
                  </Button>
                  {hasInput ? (
                    <Button variant="ghost" size="sm" onClick={handleClear}>
                      {t("Bersihkan", "Clear")}
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 grid gap-4 md:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="compare-left"
                      className="text-sm font-medium text-paper-900"
                    >
                      {t("Teks asli", "Original text")}
                    </label>
                    <span className="num text-[11px] text-paper-600">
                      {formatCount(left.length)}
                    </span>
                  </div>
                  <textarea
                    id="compare-left"
                    value={left}
                    onChange={(event) => setLeft(event.target.value)}
                    rows={10}
                    spellCheck={false}
                    placeholder={t(
                      "Tempel teks versi lama di sini...",
                      "Paste the old version here...",
                    )}
                    className={`${controlClass} mt-2 w-full resize-y py-2.5 font-mono text-xs leading-relaxed`}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="compare-right"
                      className="text-sm font-medium text-paper-900"
                    >
                      {t("Teks baru", "New text")}
                    </label>
                    <span className="num text-[11px] text-paper-600">
                      {formatCount(right.length)}
                    </span>
                  </div>
                  <textarea
                    id="compare-right"
                    value={right}
                    onChange={(event) => setRight(event.target.value)}
                    rows={10}
                    spellCheck={false}
                    placeholder={t(
                      "Tempel teks versi baru di sini...",
                      "Paste the new version here...",
                    )}
                    className={`${controlClass} mt-2 w-full resize-y py-2.5 font-mono text-xs leading-relaxed`}
                  />
                </div>
              </div>

              {tooLong ? (
                <div className="mt-3">
                  <Alert tone="warning" title={t("Teks terlalu panjang", "Text too long")}>
                    {t(
                      "Total kedua teks melebihi batas 200.000 karakter. Pendekkan salah satu teks lalu coba lagi.",
                      "The combined length exceeds the 200,000 character limit. Shorten one of the texts and try again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </div>

            {evaluation.error ? (
              <Alert
                tone="danger"
                title={t("Teks tidak bisa dibandingkan", "The text could not be compared")}
              >
                {evaluation.error}
              </Alert>
            ) : null}

            {result ? (
              <section
                aria-labelledby="compare-result-heading"
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="compare-result-heading"
                      className="text-sm font-medium text-paper-900"
                    >
                      {t("Hasil perbandingan", "Comparison result")}
                    </h2>
                    {result.identical ? (
                      <Badge tone="success">
                        {t("Sama persis", "Identical")}
                      </Badge>
                    ) : null}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void handleCopySummary()}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("Tersalin", "Copied")}
                      </>
                    ) : (
                      t("Salin ringkasan", "Copy summary")
                    )}
                  </Button>
                </div>

                <div
                  className="mt-3 flex flex-wrap gap-2"
                  role="status"
                  aria-live="polite"
                >
                  <Badge tone="success">
                    +{formatCount(result.summary.added)} {unitLabel}
                  </Badge>
                  <Badge tone="danger">
                    -{formatCount(result.summary.removed)} {unitLabel}
                  </Badge>
                  <Badge tone="neutral">
                    {formatCount(result.summary.unchanged)} {t("sama", "unchanged")}
                  </Badge>
                </div>

                {result.identical ? (
                  <p className="mt-3 text-sm leading-relaxed text-paper-600">
                    {t(
                      "Kedua teks sama persis. Tidak ada bagian yang ditambah atau dihapus.",
                      "Both texts are exactly the same. Nothing was added or removed.",
                    )}
                  </p>
                ) : null}

                <div className="mt-4">
                  {result.mode === "lines" ? (
                    <LineView result={result} t={t} />
                  ) : (
                    <WordView result={result} t={t} />
                  )}
                </div>
              </section>
            ) : !evaluation.error && hasInput ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <p className="text-sm text-paper-600">
                  {t(
                    "Isi kedua teks untuk melihat perbedaannya.",
                    "Fill in both texts to see the differences.",
                  )}
                </p>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <GitCompareArrows
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Perbandingan memakai algoritma Myers untuk menandai bagian yang sama, ditambah, dan dihapus pada mode baris atau kata.",
                    "The comparison uses the Myers algorithm to mark unchanged, added, and removed parts in line or word mode.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan", "Summary")}
              items={summaryItems}
            />

            <AsideBlock>
              <Fieldset legend={t("Mode perbandingan", "Comparison mode")}>
                <RadioChips
                  name="compare-mode"
                  label={t("Mode perbandingan", "Comparison mode")}
                  value={mode}
                  options={[
                    { value: "lines", label: t("Per baris", "By line") },
                    { value: "words", label: t("Per kata", "By word") },
                  ]}
                  onChange={(value) => setMode(value as TextDiffMode)}
                />
              </Fieldset>
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Mode per baris cocok untuk kode, daftar, dan catatan. Mode per kata cocok untuk paragraf dan naskah yang diedit ringan.",
                "Line mode suits code, lists, and notes. Word mode suits paragraphs and lightly edited prose.",
              )}
            </WorkbenchNote>

            <WorkbenchNote>
              {t(
                "Batas total 200.000 karakter dan 12.000 potongan. Baris atau kata yang sama tetap ditampilkan sebagai konteks.",
                "Limits are 200,000 characters and 12,000 tokens total. Matching lines or words stay visible as context.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
