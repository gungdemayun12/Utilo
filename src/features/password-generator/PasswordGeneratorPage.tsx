import { Check, Copy, Info, KeyRound, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
import { Field, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import {
  generatePasswords,
  MAX_PASSWORD_COUNT,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type GeneratedPasswordResult,
  type PasswordStrength,
} from "../../lib/utility/password";

const LENGTH_PRESETS = [
  { value: "12", label: "12" },
  { value: "16", label: "16" },
  { value: "24", label: "24" },
  { value: "32", label: "32" },
];

const COUNT_OPTIONS = [
  { value: "1", label: "1" },
  { value: "3", label: "3" },
  { value: "5", label: "5" },
];

export function PasswordGeneratorPage() {
  const { locale, t } = useLocale();
  const tool = getTool("password-generator", locale);

  // Only store non-sensitive preferences, never generated passwords.
  const [lengthRaw, setLengthRaw] = useStoredState<number>(
    "utilo:password:length",
    16,
  );
  const [uppercase, setUppercase] = useStoredState<boolean>(
    "utilo:password:upper",
    true,
  );
  const [lowercase, setLowercase] = useStoredState<boolean>(
    "utilo:password:lower",
    true,
  );
  const [numbers, setNumbers] = useStoredState<boolean>(
    "utilo:password:numbers",
    true,
  );
  const [symbols, setSymbols] = useStoredState<boolean>(
    "utilo:password:symbols",
    true,
  );
  const [excludeAmbiguous, setExcludeAmbiguous] = useStoredState<boolean>(
    "utilo:password:no-ambiguous",
    false,
  );
  const [countRaw, setCountRaw] = useStoredState<number>(
    "utilo:password:count",
    1,
  );

  const length = Number.isInteger(lengthRaw)
    ? Math.min(MAX_PASSWORD_LENGTH, Math.max(MIN_PASSWORD_LENGTH, lengthRaw))
    : 16;
  const count = Number.isInteger(countRaw)
    ? Math.min(MAX_PASSWORD_COUNT, Math.max(1, countRaw))
    : 1;

  const hasCharset = uppercase || lowercase || numbers || symbols;

  const [result, setResult] = useState<GeneratedPasswordResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const runGenerate = useCallback(() => {
    if (!hasCharset) {
      setResult(null);
      setError(
        t(
          "Pilih minimal satu jenis karakter agar password bisa dibuat.",
          "Select at least one character type to generate a password.",
        ),
      );
      return;
    }

    try {
      const next = generatePasswords(
        {
          length,
          uppercase,
          lowercase,
          numbers,
          symbols,
          excludeAmbiguous,
        },
        count,
      );
      setResult(next);
      setError(null);
      setCopiedIndex(null);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : t("Gagal membuat password.", "Failed to generate password."));
    }
  }, [hasCharset, length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, count, t]);

  useEffect(() => {
    runGenerate();
  }, [runGenerate]);

  async function copyPassword(pwd: string, index: number) {
    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedIndex(index);
      window.setTimeout(() => {
        setCopiedIndex((curr) => (curr === index ? null : curr));
      }, 1800);
    } catch {
      // Clipboard blocked in some non-HTTPS or headless contexts.
    }
  }

  const strengthLabel: Record<PasswordStrength, string> = {
    weak: t("Lemah", "Weak"),
    fair: t("Cukup", "Fair"),
    strong: t("Kuat", "Strong"),
    "very-strong": t("Sangat kuat", "Very strong"),
  };

  const strengthTone: Record<
    PasswordStrength,
    "danger" | "warning" | "success"
  > = {
    weak: "danger",
    fair: "warning",
    strong: "success",
    "very-strong": "success",
  };

  const summaryItems = [
    { label: t("Panjang", "Length"), value: `${formatCount(length)} ${t("karakter", "chars")}` },
    { label: t("Jumlah", "Count"), value: formatCount(count) },
    {
      label: t("Entropi", "Entropy"),
      value: result ? `${formatCount(result.entropyBits)} bit` : "-",
    },
    {
      label: t("Kekuatan", "Strength"),
      value: result ? strengthLabel[result.strength] : "-",
    },
  ];

  const charsetToggles = [
    {
      id: "pw-upper",
      label: t("Huruf besar (A-Z)", "Uppercase (A-Z)"),
      checked: uppercase,
      onChange: setUppercase,
    },
    {
      id: "pw-lower",
      label: t("Huruf kecil (a-z)", "Lowercase (a-z)"),
      checked: lowercase,
      onChange: setLowercase,
    },
    {
      id: "pw-numbers",
      label: t("Angka (0-9)", "Numbers (0-9)"),
      checked: numbers,
      onChange: setNumbers,
    },
    {
      id: "pw-symbols",
      label: t("Simbol (!@#$...)", "Symbols (!@#$...)"),
      checked: symbols,
      onChange: setSymbols,
    },
    {
      id: "pw-ambiguous",
      label: t("Hindari karakter mirip (0, O, 1, l, I)", "Exclude ambiguous (0, O, 1, l, I)"),
      checked: excludeAmbiguous,
      onChange: setExcludeAmbiguous,
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  <h2 className="text-sm font-medium text-paper-900">
                    {t("Hasil password", "Generated password")}
                  </h2>
                </div>
                {result ? (
                  <Badge tone={strengthTone[result.strength]}>
                    {strengthLabel[result.strength]} ({formatCount(result.entropyBits)} bit)
                  </Badge>
                ) : null}
              </div>

              {error ? (
                <div className="mt-4">
                  <Alert tone="warning" title={t("Pengaturan belum lengkap", "Incomplete settings")}>
                    {error}
                  </Alert>
                </div>
              ) : null}

              {result ? (
                <ul className="mt-4 space-y-2.5" aria-live="polite">
                  {result.passwords.map((pwd, idx) => (
                    <li
                      key={`${idx}-${pwd.slice(0, 6)}`}
                      className="flex items-center justify-between gap-3 rounded-control border border-paper-200 bg-paper-50 px-3 py-2.5"
                    >
                      <code className="min-w-0 flex-1 break-all font-mono text-sm tracking-wide text-paper-900">
                        {pwd}
                      </code>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void copyPassword(pwd, idx)}
                        aria-label={t(`Salin password ${idx + 1}`, `Copy password ${idx + 1}`)}
                      >
                        {copiedIndex === idx ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-success-500" aria-hidden="true" />
                            {t("Tersalin", "Copied")}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("Salin", "Copy")}
                          </>
                        )}
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-4">
                <Button onClick={runGenerate} disabled={!hasCharset} fullWidth size="lg">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  {t("Buat password baru", "Generate new password")}
                </Button>
              </div>
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Dibuat memakai crypto.getRandomValues. Salin hasilnya sebelum menutup halaman karena tidak ada riwayat password.",
                    "Generated with crypto.getRandomValues. Copy the result before closing the page because no password history is kept.",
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
              <Field
                id="pw-length"
                label={t(`Panjang: ${formatCount(length)} karakter`, `Length: ${formatCount(length)} characters`)}
                hint={t(
                  `Antara ${MIN_PASSWORD_LENGTH} dan ${MAX_PASSWORD_LENGTH} karakter.`,
                  `Between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
                )}
              >
                <input
                  id="pw-length"
                  type="range"
                  min={MIN_PASSWORD_LENGTH}
                  max={64}
                  step={1}
                  value={Math.min(64, length)}
                  onChange={(e) => setLengthRaw(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-accent-600"
                />
                <div className="mt-3">
                  <RadioChips
                    name="pw-length-preset"
                    label={t("Preset panjang", "Length presets")}
                    value={LENGTH_PRESETS.some((p) => Number(p.value) === length) ? String(length) : ""}
                    options={LENGTH_PRESETS}
                    onChange={(v) => setLengthRaw(Number(v))}
                  />
                </div>
              </Field>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Kombinasi karakter", "Character sets")}>
                <div className="space-y-2.5">
                  {charsetToggles.map((item) => (
                    <label
                      key={item.id}
                      htmlFor={item.id}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-paper-800"
                    >
                      <input
                        id={item.id}
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => item.onChange(e.target.checked)}
                        className="h-4 w-4 rounded border-paper-500 accent-accent-600"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Jumlah hasil", "Output count")}>
                <RadioChips
                  name="pw-count"
                  label={t("Jumlah password", "Password count")}
                  value={String(count)}
                  options={COUNT_OPTIONS}
                  onChange={(v) => setCountRaw(Number(v))}
                />
              </Fieldset>
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Gunakan minimal 16 karakter dengan huruf, angka, dan simbol untuk akun penting.",
                "Use at least 16 characters with letters, numbers, and symbols for important accounts.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
