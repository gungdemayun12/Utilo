import { Check, Copy, Download, Eraser } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Fieldset, RadioChips, controlClass } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { downloadBlob } from "../../lib/fs/download";
import { formatCount } from "../../lib/format/bytes";
import { MAX_TEXT_CHARS } from "../../lib/utility/text";
import {
  cleanText,
  type CleanSort,
  type CleanTextOptions,
} from "../../lib/utility/cleanText";

const SAMPLE = `Halo  dunia  

Halo  dunia
Teks\u200B dengan karakter tersembunyi
baris ketiga   `;

const DEFAULT_OPTIONS: CleanTextOptions = {
  removeDuplicates: true,
  removeBlankLines: true,
  collapseSpaces: true,
  trimLines: true,
  removeInvisible: true,
  sort: "none",
};

function StatCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-control border border-paper-200 bg-paper-50 px-3 py-2">
      <dt className="text-[11px] text-paper-600">{label}</dt>
      <dd className="num mt-0.5 text-sm font-medium text-paper-900">{value}</dd>
    </div>
  );
}

export function CleanTextPage() {
  const { locale, t } = useLocale();
  const tool = getTool("clean-text", locale);

  const [input, setInput] = useState("");
  const [options, setOptions] = useState<CleanTextOptions>(DEFAULT_OPTIONS);
  const [copied, setCopied] = useState(false);

  const tooLong = input.length > MAX_TEXT_CHARS;
  const hasInput = input.trim().length > 0 || input.length > 0;

  const result = useMemo(() => {
    if (input.length === 0) {
      return {
        text: "",
        stats: {
          linesBefore: 0,
          linesAfter: 0,
          duplicatesRemoved: 0,
          blankRemoved: 0,
          invisibleRemoved: 0,
          charactersBefore: 0,
          charactersAfter: 0,
        },
      };
    }
    return cleanText(input, options);
  }, [input, options]);

  function update<K extends keyof CleanTextOptions>(
    key: K,
    value: CleanTextOptions[K],
  ) {
    setOptions((prev) => ({ ...prev, [key]: value }));
    setCopied(false);
  }

  async function handleCopy() {
    if (!result.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  function handleDownload() {
    if (!result.text) return;
    const blob = new Blob([result.text], {
      type: "text/plain;charset=utf-8",
    });
    downloadBlob(blob, "teks-rapi.txt");
  }

  const stats = result.stats;
  const summaryItems = [
    {
      label: t("Baris", "Lines"),
      value: hasInput
        ? `${formatCount(stats.linesBefore)} -> ${formatCount(stats.linesAfter)}`
        : "-",
    },
    {
      label: t("Duplikat dihapus", "Duplicates removed"),
      value: hasInput ? formatCount(stats.duplicatesRemoved) : "-",
    },
    {
      label: t("Baris kosong dihapus", "Blank lines removed"),
      value: hasInput ? formatCount(stats.blankRemoved) : "-",
    },
    {
      label: t("Karakter tak terlihat", "Invisible characters"),
      value: hasInput ? formatCount(stats.invisibleRemoved) : "-",
    },
    {
      label: t("Karakter", "Characters"),
      value: hasInput
        ? `${formatCount(stats.charactersBefore)} -> ${formatCount(stats.charactersAfter)}`
        : "-",
    },
  ];

  const showEmptyResult = hasInput && !tooLong && result.text === "";

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="clean-text-input"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Teks masukan", "Input text")}
                </label>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setInput(SAMPLE);
                      setCopied(false);
                    }}
                  >
                    {t("Contoh", "Sample")}
                  </Button>
                  {input.length > 0 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setInput("");
                        setCopied(false);
                      }}
                    >
                      {t("Bersihkan", "Clear")}
                    </Button>
                  ) : null}
                </div>
              </div>
              <textarea
                id="clean-text-input"
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  setCopied(false);
                }}
                rows={10}
                spellCheck={false}
                placeholder={t(
                  "Tempel teks berantakan di sini...\n\nContoh:\nTeks  dengan   spasi ganda\n\nTeks  dengan   spasi ganda",
                  "Paste messy text here...\n\nExample:\nText  with   extra spaces\n\nText  with   extra spaces",
                )}
                className={`${controlClass} mt-2 w-full resize-y py-2.5 font-mono text-xs leading-relaxed`}
                aria-invalid={tooLong}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="num text-[11px] text-paper-600">
                  {formatCount(input.length)} / {formatCount(MAX_TEXT_CHARS)}{" "}
                  {t("karakter", "characters")}
                </span>
                <span className="num text-[11px] text-paper-600">
                  {t(
                    `${formatCount(stats.linesBefore)} baris`,
                    `${formatCount(stats.linesBefore)} lines`,
                  )}
                </span>
              </div>

              {tooLong ? (
                <div className="mt-3">
                  <Alert tone="warning" title={t("Teks terlalu panjang", "Text too long")}>
                    {t(
                      `Kurangi ${formatCount(input.length - MAX_TEXT_CHARS)} karakter agar bisa dirapikan.`,
                      `Remove ${formatCount(input.length - MAX_TEXT_CHARS)} characters to clean it.`,
                    )}
                  </Alert>
                </div>
              ) : null}
            </div>

            {hasInput && !tooLong ? (
              <section
                aria-labelledby="clean-text-output-heading"
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="clean-text-output-heading"
                    className="text-sm font-medium text-paper-900"
                  >
                    {t("Hasil", "Output")}
                  </h2>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void handleCopy()}
                      disabled={!result.text}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("Tersalin", "Copied")}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("Salin", "Copy")}
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleDownload}
                      disabled={!result.text}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      .txt
                    </Button>
                  </div>
                </div>

                {showEmptyResult ? (
                  <div className="mt-3">
                    <Alert tone="info" title={t("Tidak ada teks tersisa", "No text left")}>
                      {t(
                        "Semua baris terhapus oleh pilihan yang aktif. Matikan salah satu pilihan untuk mempertahankan isinya.",
                        "Every line was removed by the active options. Turn one option off to keep the content.",
                      )}
                    </Alert>
                  </div>
                ) : (
                  <textarea
                    id="clean-text-output"
                    readOnly
                    value={result.text}
                    rows={10}
                    aria-label={t("Teks hasil", "Cleaned text")}
                    className={`${controlClass} mt-3 w-full resize-y cursor-text py-2.5 font-mono text-xs leading-relaxed`}
                    onClick={(event) =>
                      (event.target as HTMLTextAreaElement).select()
                    }
                  />
                )}

                <dl className="mt-4 grid gap-2 sm:grid-cols-3">
                  <StatCell
                    label={t("Baris sebelum", "Lines before")}
                    value={formatCount(stats.linesBefore)}
                  />
                  <StatCell
                    label={t("Baris sesudah", "Lines after")}
                    value={formatCount(stats.linesAfter)}
                  />
                  <StatCell
                    label={t("Duplikat dihapus", "Duplicates removed")}
                    value={formatCount(stats.duplicatesRemoved)}
                  />
                  <StatCell
                    label={t("Baris kosong dihapus", "Blank lines removed")}
                    value={formatCount(stats.blankRemoved)}
                  />
                  <StatCell
                    label={t("Karakter tak terlihat dihapus", "Invisible characters removed")}
                    value={formatCount(stats.invisibleRemoved)}
                  />
                  <StatCell
                    label={t("Karakter", "Characters")}
                    value={`${formatCount(stats.charactersBefore)} -> ${formatCount(stats.charactersAfter)}`}
                  />
                </dl>
              </section>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Eraser
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Opsi yang aktif diterapkan saat kamu menekan tombol rapikan. Teks asli di kolom masukan tidak diubah.",
                    "Active options are applied when you press the clean button. The original text in the input box is not changed.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan teks", "Text summary")}
              items={summaryItems}
            />

            <AsideBlock>
              <Fieldset legend={t("Pilihan rapikan", "Cleaning options")}>
                <div className="space-y-1">
                  {(
                    [
                      ["removeDuplicates", t("Hapus baris duplikat", "Remove duplicate lines")],
                      ["removeBlankLines", t("Hapus baris kosong", "Remove blank lines")],
                      ["collapseSpaces", t("Rapatkan spasi ganda", "Collapse extra spaces")],
                      ["trimLines", t("Potong spasi di ujung baris", "Trim line edges")],
                      ["removeInvisible", t("Hapus karakter tak terlihat", "Remove invisible characters")],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800"
                    >
                      <input
                        type="checkbox"
                        checked={options[key]}
                        onChange={(event) => update(key, event.target.checked)}
                        className="h-5 w-5 accent-accent-solid"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Urutkan baris", "Sort lines")}>
                <RadioChips
                  name="clean-text-sort"
                  label={t("Urutkan baris", "Sort lines")}
                  value={options.sort}
                  options={[
                    { value: "none", label: t("Tidak", "None") },
                    { value: "asc", label: t("A-Z", "A-Z") },
                    { value: "desc", label: t("Z-A", "Z-A") },
                  ]}
                  onChange={(value) => update("sort", value as CleanSort)}
                />
              </Fieldset>
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Karakter tak terlihat mencakup zero-width space, penanda arah teks, spasi non-standar, dan karakter kontrol.",
                "Invisible characters include zero-width spaces, bidi marks, non-standard spaces, and control characters.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
