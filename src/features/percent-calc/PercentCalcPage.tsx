import { Check, Copy, Percent } from "lucide-react";
import { useMemo, useState } from "react";
import { AsideBlock, ToolWorkbench } from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { calcPercent, type PercentMode } from "../../lib/utility/percent";

type ModeOption = {
  value: PercentMode;
  label: string;
  aLabel: string;
  bLabel: string;
  aPlaceholder: string;
  bPlaceholder: string;
  question: string;
};

export function PercentCalcPage() {
  const { locale, t } = useLocale();
  const tool = getTool("percent-calc", locale);

  const [mode, setMode] = useStoredState<PercentMode>(
    "utilo:percent:mode",
    "of",
  );
  const [aVal, setAVal] = useState("");
  const [bVal, setBVal] = useState("");
  const [copied, setCopied] = useState(false);

  const modeOptions: ModeOption[] = [
    {
      value: "of",
      label: t("X% dari Y", "X% of Y"),
      aLabel: t("Persentase (%)", "Percentage (%)"),
      bLabel: t("Nilai dasar", "Base value"),
      aPlaceholder: "15",
      bPlaceholder: "200",
      question: t("Berapa X% dari Y?", "What is X% of Y?"),
    },
    {
      value: "is",
      label: t("X adalah ?% dari Y", "X is ?% of Y"),
      aLabel: t("Nilai bagian", "Part value"),
      bLabel: t("Nilai total", "Total value"),
      aPlaceholder: "30",
      bPlaceholder: "200",
      question: t("X adalah berapa persen dari Y?", "X is what percent of Y?"),
    },
    {
      value: "change",
      label: t("Naik/Turun %", "% Change"),
      aLabel: t("Nilai awal", "From value"),
      bLabel: t("Nilai akhir", "To value"),
      aPlaceholder: "200",
      bPlaceholder: "250",
      question: t("Berapa % perubahan dari X ke Y?", "What is the % change from X to Y?"),
    },
    {
      value: "add",
      label: t("Tambah X%", "Add X%"),
      aLabel: t("Persentase yang ditambah (%)", "Add percentage (%)"),
      bLabel: t("Nilai dasar", "Base value"),
      aPlaceholder: "10",
      bPlaceholder: "200",
      question: t("Berapa Y ditambah X%?", "What is Y plus X%?"),
    },
    {
      value: "sub",
      label: t("Kurang X%", "Subtract X%"),
      aLabel: t("Persentase yang dikurang (%)", "Subtract percentage (%)"),
      bLabel: t("Nilai dasar", "Base value"),
      aPlaceholder: "10",
      bPlaceholder: "200",
      question: t("Berapa Y dikurangi X%?", "What is Y minus X%?"),
    },
  ];

  const currentMode = modeOptions.find((m) => m.value === mode) ?? modeOptions[0]!;

  const result = useMemo(
    () => calcPercent(mode, aVal, bVal),
    [mode, aVal, bVal],
  );

  async function handleCopy() {
    if (!result.ok) return;
    try {
      await navigator.clipboard.writeText(result.formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard not available
    }
  }

  function handleModeChange(newMode: PercentMode) {
    setMode(newMode);
    setAVal("");
    setBVal("");
    setCopied(false);
  }

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Fieldset legend={t("Mode perhitungan", "Calculation mode")}>
                <RadioChips
                  name="percent-mode"
                  label={t("Mode perhitungan", "Calculation mode")}
                  value={mode}
                  options={modeOptions.map((m) => ({ value: m.value, label: m.label }))}
                  onChange={(v) => handleModeChange(v as PercentMode)}
                />
              </Fieldset>

              <p className="mt-3 text-xs font-medium text-paper-700">
                {currentMode.question}
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field
                  id="percent-a"
                  label={currentMode.aLabel}
                  error={
                    aVal.trim() !== "" &&
                    !Number.isFinite(Number(aVal.replace(",", ".")))
                      ? t("Masukkan angka.", "Enter a number.")
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2">
                    <TextInput
                      id="percent-a"
                      type="text"
                      inputMode="decimal"
                      value={aVal}
                      onChange={(e) => { setAVal(e.target.value); setCopied(false); }}
                      placeholder={currentMode.aPlaceholder}
                      aria-invalid={
                        aVal.trim() !== "" &&
                        !Number.isFinite(Number(aVal.replace(",", ".")))
                      }
                    />
                    {(mode === "of" || mode === "add" || mode === "sub") && (
                      <span className="num shrink-0 text-sm text-paper-600">%</span>
                    )}
                  </div>
                </Field>

                <Field
                  id="percent-b"
                  label={currentMode.bLabel}
                  error={
                    bVal.trim() !== "" &&
                    !Number.isFinite(Number(bVal.replace(",", ".")))
                      ? t("Masukkan angka.", "Enter a number.")
                      : undefined
                  }
                >
                  <TextInput
                    id="percent-b"
                    type="text"
                    inputMode="decimal"
                    value={bVal}
                    onChange={(e) => { setBVal(e.target.value); setCopied(false); }}
                    placeholder={currentMode.bPlaceholder}
                    aria-invalid={
                      bVal.trim() !== "" &&
                      !Number.isFinite(Number(bVal.replace(",", ".")))
                    }
                  />
                </Field>
              </div>
            </div>

            {/* Result card — live preview */}
            {(aVal.trim() || bVal.trim()) ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-paper-600">
                      {t("Hasil", "Result")}
                    </p>
                    <p
                      className="num mt-1 text-3xl font-bold text-paper-900"
                      role="status"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {result.ok ? (
                        result.formatted
                      ) : (
                        <span className="text-lg font-normal text-paper-400">—</span>
                      )}
                    </p>
                    {result.ok ? (
                      <p className="num mt-2 text-xs text-paper-500">
                        {result.explanation}
                      </p>
                    ) : aVal.trim() && bVal.trim() ? (
                      <p className="mt-2 text-xs text-danger-500">{result.error}</p>
                    ) : null}
                  </div>
                  {result.ok ? (
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      aria-label={copied ? t("Disalin", "Copied") : t("Salin hasil", "Copy result")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-paper-400 px-3 text-xs text-paper-600 transition-colors hover:bg-paper-100 shrink-0"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {copied ? t("Disalin", "Copied") : t("Salin", "Copy")}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Percent
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Tidak ada data yang dikirim ke server. Langkah penghitungan ditampilkan di bawah hasil.",
                    "Nothing is sent to a server. The calculation steps are shown below the result.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <AsideBlock divided={false}>
              <h2 className="text-sm font-medium text-paper-900">
                {t("Panduan cepat", "Quick guide")}
              </h2>
              <ul className="mt-3 space-y-2">
                {modeOptions.map((m) => (
                  <li key={m.value}>
                    <button
                      type="button"
                      onClick={() => handleModeChange(m.value)}
                      className={[
                        "w-full cursor-pointer rounded-card border px-3 py-2 text-left text-xs transition-colors",
                        mode === m.value
                          ? "border-accent-400 bg-accent-50 text-accent-700 font-medium"
                          : "border-paper-200 bg-surface text-paper-600 hover:bg-paper-50",
                      ].join(" ")}
                    >
                      {m.label}
                      <span className="mt-0.5 block text-[11px] text-paper-600">
                        {m.question}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </AsideBlock>
          </>
        }
      />
    </ToolPage>
  );
}
