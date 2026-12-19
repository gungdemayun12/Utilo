import { Check, Copy, Type } from "lucide-react";
import { useMemo, useState } from "react";
import { AsideBlock, ToolWorkbench } from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { controlClass, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { convertCase, MAX_TEXT_CHARS, type CaseFormat } from "../../lib/utility/text";
import { formatCount } from "../../lib/format/bytes";

export function CaseConverterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("case-converter", locale);

  const [input, setInput] = useState("");
  const [format, setFormat] = useStoredState<CaseFormat>(
    "utilo:case:format",
    "upper",
  );
  const [copied, setCopied] = useState(false);

  const tooLong = input.length > MAX_TEXT_CHARS;

  const output = useMemo(() => {
    if (tooLong || input.trim() === "") return "";
    return convertCase(input, format);
  }, [input, format, tooLong]);

  const formatOptions: { value: CaseFormat; label: string }[] = [
    { value: "upper", label: "KAPITAL" },
    { value: "lower", label: "kecil" },
    { value: "title", label: "Title Case" },
    { value: "sentence", label: "Sentence case" },
    { value: "camel", label: "camelCase" },
    { value: "pascal", label: "PascalCase" },
    { value: "snake", label: "snake_case" },
    { value: "kebab", label: "kebab-case" },
  ];

  async function handleCopy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API not available
    }
  }

  function handleClear() {
    setInput("");
    setCopied(false);
  }

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="case-input"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Teks masukan", "Input text")}
                </label>
                <span className="num text-[11px] text-paper-500">
                  {formatCount(input.length)} / {formatCount(MAX_TEXT_CHARS)}
                </span>
              </div>
              <textarea
                id="case-input"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setCopied(false);
                }}
                rows={8}
                placeholder={t(
                  "Tempel atau ketik teks di sini...",
                  "Paste or type text here...",
                )}
                className={`${controlClass} mt-2 w-full resize-y font-mono text-sm`}
                aria-invalid={tooLong}
              />

              {tooLong ? (
                <div className="mt-3">
                  <Alert tone="warning" title={t("Teks terlalu panjang", "Text too long")}>
                    {t(
                      `Kurangi ${formatCount(input.length - MAX_TEXT_CHARS)} karakter.`,
                      `Remove ${formatCount(input.length - MAX_TEXT_CHARS)} characters.`,
                    )}
                  </Alert>
                </div>
              ) : null}            </div>

            {output ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-paper-900">
                    {t("Hasil", "Output")}
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => void handleCopy()}
                    aria-label={
                      copied
                        ? t("Disalin", "Copied")
                        : t("Salin hasil", "Copy output")
                    }
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {t("Disalin", "Copied")}
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        {t("Salin", "Copy")}
                      </>
                    )}
                  </Button>
                </div>
                <textarea
                  readOnly
                  value={output}
                  rows={8}
                  aria-label={t("Teks hasil konversi", "Converted text")}
                  className={`${controlClass} mt-2 w-full resize-y cursor-text font-mono text-sm`}
                  onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                />
              </div>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Type
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Teks asli tetap di kolom masukan sampai kamu menekan tombol konversi.",
                    "The original text stays in the input box until you press the convert button.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <AsideBlock>
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="case-format"
                  label={t("Format keluaran", "Output format")}
                  value={format}
                  options={formatOptions}
                  onChange={(v) => {
                    setFormat(v as CaseFormat);
                    setCopied(false);
                  }}
                />
              </Fieldset>
            </AsideBlock>

            {input.length > 0 ? (
              <AsideBlock>
                <Button
                  variant="ghost"
                  fullWidth
                  onClick={handleClear}
                >
                  {t("Hapus teks", "Clear text")}
                </Button>
              </AsideBlock>
            ) : null}
          </>
        }
      />
    </ToolPage>
  );
}
