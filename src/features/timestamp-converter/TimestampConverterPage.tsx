import { Check, Copy, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Button } from "../../components/ui/Button";
import { controlClass, Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import {
  formatUnixDisplay,
  parseDateTimeLocal,
  parseUnixTimestamp,
  toDateTimeLocalValue,
} from "../../lib/utility/timestamp";
import { formatCount } from "../../lib/format/bytes";

type CopiedField = "unix" | "unixMs" | "utc" | "iso" | null;

export function TimestampConverterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("timestamp-converter", locale);

  const [tsInput, setTsInput] = useState("");
  const [dateInput, setDateInput] = useState("");
  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const [nowUnix, setNowUnix] = useState(() => Math.floor(Date.now() / 1000));

  // Tick the clock for the "current time" display.
  useEffect(() => {
    const id = setInterval(() => {
      setNowUnix(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const tsParsed = tsInput.trim() ? parseUnixTimestamp(tsInput) : null;
  const dateParsed = dateInput ? parseDateTimeLocal(dateInput) : null;

  // Determine the active unix value from whichever input was last touched.
  const activeUnix = tsParsed?.ok
    ? tsParsed.unix
    : dateParsed?.ok
      ? dateParsed.unix
      : null;

  const display =
    activeUnix !== null ? formatUnixDisplay(activeUnix) : null;

  async function copyText(text: string, field: CopiedField) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard not available
    }
  }

  function handleUseNow() {
    const now = Math.floor(Date.now() / 1000);
    setTsInput(String(now));
    setDateInput(toDateTimeLocalValue(now));
    setCopiedField(null);
  }

  function handleTsChange(value: string) {
    setTsInput(value);
    setCopiedField(null);
    // Sync date input if ts is valid
    const parsed = value.trim() ? parseUnixTimestamp(value) : null;
    if (parsed?.ok) {
      setDateInput(toDateTimeLocalValue(parsed.unix));
    }
  }

  function handleDateChange(value: string) {
    setDateInput(value);
    setCopiedField(null);
    // Sync ts input if date is valid
    const parsed = value ? parseDateTimeLocal(value) : null;
    if (parsed?.ok) {
      setTsInput(String(parsed.unix));
    } else {
      // Clear ts only if date input is non-empty but invalid — keep old ts otherwise
    }
  }

  const summaryItems = [
    {
      label: t("Waktu sekarang (Unix)", "Current time (Unix)"),
      value: formatCount(nowUnix),
    },
    ...(activeUnix !== null
      ? [
          {
            label: "UTC",
            value: display?.utc ?? "-",
          },
          {
            label: t("Relatif", "Relative"),
            value: display?.relative ?? "-",
          },
        ]
      : []),
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-medium text-paper-900">
                  {t("Konverter Unix Timestamp", "Unix Timestamp Converter")}
                </h2>
                <Button variant="secondary" onClick={handleUseNow}>
                  {t("Waktu sekarang", "Use current time")}
                </Button>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {/* Unix timestamp input */}
                <div>
                  <Field
                    id="ts-unix"
                    label={t("Unix Timestamp (detik)", "Unix Timestamp (seconds)")}
                    hint={
                      tsParsed && !tsParsed.ok
                        ? undefined
                        : tsParsed?.ok && tsParsed.unit === "milliseconds"
                          ? t(
                              "Terdeteksi sebagai milidetik, dikonversi ke detik.",
                              "Detected as milliseconds, converted to seconds.",
                            )
                          : t(
                              "Contoh: 1700000000. Milidetik juga otomatis dideteksi.",
                              "Example: 1700000000. Milliseconds are auto-detected.",
                            )
                    }
                    error={
                      tsInput.trim() && tsParsed && !tsParsed.ok
                        ? tsParsed.error
                        : undefined
                    }
                  >
                    <TextInput
                      id="ts-unix"
                      type="text"
                      inputMode="numeric"
                      value={tsInput}
                      onChange={(e) => handleTsChange(e.target.value)}
                      placeholder="1700000000"
                      aria-invalid={Boolean(tsInput.trim() && tsParsed && !tsParsed.ok)}
                    />
                  </Field>

                  {tsParsed?.ok ? (
                    <div className="mt-3 space-y-2">
                      <ResultRow
                        label={t("Unix (detik)", "Unix (seconds)")}
                        value={String(tsParsed.unix)}
                        copied={copiedField === "unix"}
                        onCopy={() => void copyText(String(tsParsed.unix), "unix")}
                        copyLabel={t("Salin", "Copy")}
                        copiedLabel={t("Disalin", "Copied")}
                      />
                      <ResultRow
                        label={t("Unix (ms)", "Unix (ms)")}
                        value={String(tsParsed.unix * 1000)}
                        copied={copiedField === "unixMs"}
                        onCopy={() =>
                          void copyText(String(tsParsed.unix * 1000), "unixMs")
                        }
                        copyLabel={t("Salin", "Copy")}
                        copiedLabel={t("Disalin", "Copied")}
                      />
                    </div>
                  ) : null}
                </div>

                {/* Date/time input */}
                <div>
                  <Field
                    id="ts-date"
                    label={t("Tanggal dan Waktu (lokal)", "Date and Time (local)")}
                    hint={t(
                      "Masukkan tanggal dan waktu untuk melihat Unix timestamp-nya.",
                      "Enter a date and time to see its Unix timestamp.",
                    )}
                    error={
                      dateInput && dateParsed && !dateParsed.ok
                        ? dateParsed.error
                        : undefined
                    }
                  >
                    <input
                      id="ts-date"
                      type="datetime-local"
                      value={dateInput}
                      onChange={(e) => handleDateChange(e.target.value)}
                      className={controlClass}
                      aria-invalid={Boolean(dateInput && dateParsed && !dateParsed.ok)}
                    />
                  </Field>

                  {dateParsed?.ok ? (
                    <div className="mt-3 space-y-2">
                      <ResultRow
                        label="ISO 8601"
                        value={dateParsed.iso}
                        copied={copiedField === "iso"}
                        onCopy={() => void copyText(dateParsed.iso, "iso")}
                        copyLabel={t("Salin", "Copy")}
                        copiedLabel={t("Disalin", "Copied")}
                      />
                      <ResultRow
                        label="UTC"
                        value={formatUnixDisplay(dateParsed.unix).utc}
                        copied={copiedField === "utc"}
                        onCopy={() =>
                          void copyText(formatUnixDisplay(dateParsed.unix).utc, "utc")
                        }
                        copyLabel={t("Salin", "Copy")}
                        copiedLabel={t("Disalin", "Copied")}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Timer
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Waktu ditampilkan dalam zona waktu lokal dan UTC agar hasil bisa dicocokkan dengan log.",
                    "Times appear in your local time zone and UTC so results can be matched against logs.",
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
              <WorkbenchNote>
                {t(
                  "Masukkan Unix timestamp di kiri atau pilih tanggal di kanan. Nilai lainnya langsung diperbarui.",
                  "Enter a Unix timestamp on the left or pick a date on the right. The other value updates immediately.",
                )}
              </WorkbenchNote>
            </AsideBlock>
          </>
        }
      />
    </ToolPage>
  );
}

function ResultRow({
  label,
  value,
  copied,
  onCopy,
  copyLabel,
  copiedLabel,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
  copyLabel: string;
  copiedLabel: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-card border border-paper-200 bg-paper-50 px-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-paper-500">{label}</p>
        <p className="num mt-0.5 truncate text-sm font-medium text-paper-900">{value}</p>
      </div>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? copiedLabel : copyLabel}
        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors hover:bg-paper-200 hover:text-paper-900"
      >
        {copied ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
