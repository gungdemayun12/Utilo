import { Check, Copy, FileText, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Button } from "../../components/ui/Button";
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import {
  countGeneratedWords,
  generateLorem,
  LOREM_MAX,
  type LoremFormat,
} from "../../lib/utility/lorem";
import { formatCount } from "../../lib/format/bytes";

const FORMAT_OPTIONS: { value: LoremFormat; label: string }[] = [
  { value: "paragraphs", label: "Paragraf" },
  { value: "sentences", label: "Kalimat" },
  { value: "words", label: "Kata" },
];

export function LoremIpsumPage() {
  const { locale, t } = useLocale();
  const tool = getTool("lorem-ipsum", locale);

  const [format, setFormat] = useStoredState<LoremFormat>(
    "utilo:lorem:format",
    "paragraphs",
  );
  const [countRaw, setCountRaw] = useStoredState<string>(
    "utilo:lorem:count",
    "3",
  );
  const [sentencesPerPara, setSentencesPerPara] = useStoredState<string>(
    "utilo:lorem:spp",
    "5",
  );
  const [startWithLorem, setStartWithLorem] = useStoredState<boolean>(
    "utilo:lorem:start",
    true,
  );
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 100000));
  const [copied, setCopied] = useState(false);

  const count = Number(countRaw);
  const spp = Number(sentencesPerPara);
  const countValid =
    Number.isFinite(count) && Number.isInteger(count) &&
    count >= 1 && count <= LOREM_MAX[format];
  const sppValid =
    !Number.isFinite(spp) || spp < 1 || spp > 20
      ? false
      : true;

  const text = useMemo(() => {
    if (!countValid) return "";
    return generateLorem({
      format,
      count: countValid ? count : 3,
      sentencesPerPara: sppValid ? spp : 5,
      startWithLorem,
      seed,
    });
  }, [format, count, spp, startWithLorem, countValid, sppValid, seed]);

  const wordCount = useMemo(() => countGeneratedWords(text), [text]);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard not available
    }
  }

  function handleRegenerate() {
    setSeed(Math.floor(Math.random() * 100000));
    setCopied(false);
  }

  const summaryItems = [
    {
      label: t("Format", "Format"),
      value:
        format === "paragraphs"
          ? t("Paragraf", "Paragraphs")
          : format === "sentences"
            ? t("Kalimat", "Sentences")
            : t("Kata", "Words"),
    },
    { label: t("Jumlah", "Count"), value: countValid ? formatCount(count) : "-" },
    { label: t("Kata dihasilkan", "Words generated"), value: formatCount(wordCount) },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            {/* Live preview */}
            {text ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-paper-900">
                      {t("Pratinjau teks", "Text preview")}
                    </p>
                    <p className="num mt-0.5 text-xs text-paper-500">
                      {formatCount(wordCount)} {t("kata", "words")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      aria-label={t("Buat ulang teks", "Regenerate text")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-paper-400 px-3 text-xs text-paper-600 transition-colors hover:bg-paper-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("Buat ulang", "Regenerate")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      aria-label={copied ? t("Disalin", "Copied") : t("Salin semua", "Copy all")}
                      className={[
                        "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border px-3 text-xs transition-colors",
                        copied
                          ? "border-accent-400 bg-accent-50 text-accent-700"
                          : "border-paper-400 text-paper-600 hover:bg-paper-100",
                      ].join(" ")}
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copied ? t("Disalin", "Copied") : t("Salin semua", "Copy all")}
                    </button>
                  </div>
                </div>

                <div
                  className="mt-4 max-h-[400px] overflow-y-auto rounded-card border border-paper-200 bg-paper-50 p-4 text-sm leading-relaxed text-paper-800 select-all"
                  role="region"
                  tabIndex={0}
                  aria-label={t("Teks Lorem Ipsum yang dihasilkan", "Generated Lorem Ipsum text")}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {format === "paragraphs"
                    ? text.split("\n\n").map((para, i) => (
                        <p key={i} className={i > 0 ? "mt-4" : ""}>
                          {para}
                        </p>
                      ))
                    : text}
                </div>
              </div>
            ) : null}

            {!countValid && countRaw.trim() ? (
              <div className="rounded-card border border-danger-200 bg-danger-50 p-4">
                <p className="text-xs text-danger-700">
                  {t(
                    `Jumlah harus antara 1 dan ${LOREM_MAX[format]}.`,
                    `Count must be between 1 and ${LOREM_MAX[format]}.`,
                  )}
                </p>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <FileText
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Teks Lorem Ipsum dihasilkan secara lokal dari kumpulan kata Latin klasik. Cocok sebagai teks dummy untuk desain dan prototipe.",
                    "Lorem Ipsum text is generated locally from a classic Latin word pool. Use it as placeholder text for designs and prototypes.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList items={summaryItems} />

            <AsideBlock>
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="lorem-format"
                  label={t("Format keluaran", "Output format")}
                  value={format}
                  options={FORMAT_OPTIONS}
                  onChange={(v) => {
                    setFormat(v as LoremFormat);
                    setCopied(false);
                  }}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Field
                id="lorem-count"
                label={
                  format === "paragraphs"
                    ? t("Jumlah paragraf", "Number of paragraphs")
                    : format === "sentences"
                      ? t("Jumlah kalimat", "Number of sentences")
                      : t("Jumlah kata", "Number of words")
                }
                hint={t(
                  `Antara 1 dan ${LOREM_MAX[format]}.`,
                  `Between 1 and ${LOREM_MAX[format]}.`,
                )}
                error={
                  countRaw.trim() && !countValid
                    ? t(
                        `Masukkan angka 1 sampai ${LOREM_MAX[format]}.`,
                        `Enter a number from 1 to ${LOREM_MAX[format]}.`,
                      )
                    : undefined
                }
              >
                <TextInput
                  id="lorem-count"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={LOREM_MAX[format]}
                  step={1}
                  value={countRaw}
                  onChange={(e) => {
                    setCountRaw(e.target.value);
                    setCopied(false);
                  }}
                  placeholder="3"
                  aria-invalid={Boolean(countRaw.trim() && !countValid)}
                />
              </Field>
            </AsideBlock>

            {format === "paragraphs" ? (
              <AsideBlock>
                <Field
                  id="lorem-spp"
                  label={t("Kalimat per paragraf", "Sentences per paragraph")}
                  hint={t("Antara 1 dan 20.", "Between 1 and 20.")}
                  error={
                    sentencesPerPara.trim() && !sppValid
                      ? t("Masukkan angka 1 sampai 20.", "Enter a number from 1 to 20.")
                      : undefined
                  }
                >
                  <TextInput
                    id="lorem-spp"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={20}
                    step={1}
                    value={sentencesPerPara}
                    onChange={(e) => {
                      setSentencesPerPara(e.target.value);
                      setCopied(false);
                    }}
                    placeholder="5"
                    aria-invalid={Boolean(sentencesPerPara.trim() && !sppValid)}
                  />
                </Field>
              </AsideBlock>
            ) : null}

            <AsideBlock>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={startWithLorem}
                  onChange={(e) => {
                    setStartWithLorem(e.target.checked);
                    setCopied(false);
                  }}
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded"
                />
                <span className="text-sm text-paper-800">
                  {t(
                    'Mulai dengan "Lorem ipsum..."',
                    'Start with "Lorem ipsum..."',
                  )}
                </span>
              </label>
            </AsideBlock>

            <AsideBlock>
              <Button fullWidth onClick={handleRegenerate}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t("Buat ulang", "Regenerate")}
              </Button>
              <WorkbenchNote>
                {t(
                  "Tekan Buat Ulang untuk mendapatkan teks berbeda dengan pengaturan yang sama.",
                  "Press Regenerate to get different text with the same settings.",
                )}
              </WorkbenchNote>
            </AsideBlock>
          </>
        }
      />
    </ToolPage>
  );
}
