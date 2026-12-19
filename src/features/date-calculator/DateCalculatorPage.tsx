import { CalendarDays } from "lucide-react";
import { useMemo, useState } from "react";
import {
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import {
  Field,
  Fieldset,
  RadioChips,
  TextInput,
  controlClass,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import {
  ageOn,
  differenceDates,
  formatIsoDate,
  parseIsoDate,
  shiftDate,
  weekdayIndex,
  type CivilDate,
  type DateShiftUnit,
} from "../../lib/utility/dateCalc";

type DateMode = "difference" | "shift" | "age";

const WEEKDAYS = {
  id: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
} as const;

function todayCivil(): CivilDate {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

function weekdayName(index: number, locale: "id" | "en"): string {
  return WEEKDAYS[locale][index] ?? "-";
}

function formatLongDate(date: CivilDate, locale: "id" | "en"): string {
  const jsDate = new Date(0);
  jsDate.setUTCHours(0, 0, 0, 0);
  jsDate.setUTCFullYear(date.year, date.month - 1, date.day);
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(jsDate);
}

function DateField({
  id,
  label,
  value,
  onChange,
  disabled,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  return (
    <Field id={id} label={label} error={error}>
      <input
        id={id}
        type="date"
        min="0001-01-01"
        max="9999-12-31"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={controlClass}
        aria-invalid={Boolean(error)}
      />
    </Field>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-paper-200 py-2 last:border-b-0">
      <dt className="text-xs text-paper-600">{label}</dt>
      <dd className="num text-right text-sm font-medium text-paper-900">{value}</dd>
    </div>
  );
}

export function DateCalculatorPage() {
  const { locale, t } = useLocale();
  const tool = getTool("date-calculator", locale);

  const [mode, setMode] = useStoredState<DateMode>(
    "utilo:date:mode",
    "difference",
  );
  const [startValue, setStartValue] = useState("");
  const [endValue, setEndValue] = useState("");
  const [baseValue, setBaseValue] = useState("");
  const [amountValue, setAmountValue] = useState("30");
  const [unit, setUnit] = useState<DateShiftUnit>("days");
  const [birthValue, setBirthValue] = useState("");
  const [referenceValue, setReferenceValue] = useState("");

  const start = parseIsoDate(startValue);
  const end = parseIsoDate(endValue);
  const base = parseIsoDate(baseValue);
  const birth = parseIsoDate(birthValue);
  const reference = parseIsoDate(referenceValue);
  const amount = amountValue.trim() === "" ? null : Number(amountValue.replace(",", "."));
  const amountValid =
    amount !== null && Number.isFinite(amount) && Number.isInteger(amount);

  const invalidStart = startValue !== "" && !start;
  const invalidEnd = endValue !== "" && !end;
  const invalidBase = baseValue !== "" && !base;
  const invalidBirth = birthValue !== "" && !birth;
  const invalidReference = referenceValue !== "" && !reference;

  const difference = useMemo(() => {
    if (!start || !end) return null;
    return differenceDates(start, end);
  }, [start, end]);

  const shiftResult = useMemo(() => {
    if (!base || !amountValid || amount === null) return null;
    try {
      return { date: shiftDate(base, amount, unit), error: null as string | null };
    } catch (error) {
      return {
        date: null,
        error:
          error instanceof Error
            ? error.message
            : t("Tanggal hasil di luar jangkauan.", "The result is out of range."),
      };
    }
  }, [base, amount, amountValid, unit, t]);

  const ageResult = useMemo(() => {
    if (!birth || !reference) return null;
    const result = ageOn(birth, reference);
    if (!result) {
      return {
        tooEarly: true as const,
        result: null,
      };
    }
    return { tooEarly: false as const, result };
  }, [birth, reference]);

  function setTodayReference() {
    setReferenceValue(formatIsoDate(todayCivil()));
  }

  function setTodayBase() {
    setBaseValue(formatIsoDate(todayCivil()));
  }

  function setSample() {
    if (mode === "difference") {
      setStartValue("2024-01-31");
      setEndValue("2024-03-01");
    } else if (mode === "shift") {
      setBaseValue("2024-01-31");
      setAmountValue("1");
      setUnit("months");
    } else {
      setBirthValue("1995-08-17");
      setReferenceValue("2025-08-18");
    }
  }

  function handleModeChange(next: string) {
    setMode(next as DateMode);
  }

  const modeOptions = [
    { value: "difference", label: t("Selisih tanggal", "Date difference") },
    { value: "shift", label: t("Tambah / kurang", "Add / subtract") },
    { value: "age", label: t("Hitung usia", "Age") },
  ];

  const unitOptions = [
    { value: "days", label: t("Hari", "Days") },
    { value: "weeks", label: t("Minggu", "Weeks") },
    { value: "months", label: t("Bulan", "Months") },
    { value: "years", label: t("Tahun", "Years") },
  ];

  const summaryItems = [
    {
      label: t("Mode", "Mode"),
      value:
        mode === "difference"
          ? t("Selisih", "Difference")
          : mode === "shift"
            ? t("Geser tanggal", "Shift date")
            : t("Usia", "Age"),
    },
    ...(mode === "difference"
      ? [
          {
            label: t("Total hari", "Total days"),
            value: difference ? formatCount(difference.totalDays) : "-",
          },
        ]
      : mode === "shift"
        ? [
            {
              label: t("Tanggal hasil", "Result date"),
              value: shiftResult?.date ? formatIsoDate(shiftResult.date) : "-",
            },
          ]
        : [
            {
              label: t("Usia", "Age"),
              value: ageResult?.result
                ? `${ageResult.result.years} ${t("th", "y")} ${ageResult.result.months} ${t("bl", "m")} ${ageResult.result.days} ${t("hr", "d")}`
                : "-",
            },
          ]),
  ];

  const resultCardClass =
    "rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5";

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Fieldset legend={t("Jenis hitungan", "Calculation type")}>
                <RadioChips
                  name="date-mode"
                  label={t("Jenis hitungan", "Calculation type")}
                  value={mode}
                  options={modeOptions}
                  onChange={handleModeChange}
                />
              </Fieldset>

              {mode === "difference" ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <DateField
                    id="date-start"
                    label={t("Tanggal awal", "Start date")}
                    value={startValue}
                    onChange={setStartValue}
                    error={
                      invalidStart
                        ? t("Tanggal tidak valid.", "Invalid date.")
                        : undefined
                    }
                  />
                  <DateField
                    id="date-end"
                    label={t("Tanggal akhir", "End date")}
                    value={endValue}
                    onChange={setEndValue}
                    error={
                      invalidEnd ? t("Tanggal tidak valid.", "Invalid date.") : undefined
                    }
                  />
                </div>
              ) : null}

              {mode === "shift" ? (
                <>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <DateField
                      id="date-base"
                      label={t("Tanggal awal", "Start date")}
                      value={baseValue}
                      onChange={setBaseValue}
                      error={
                        invalidBase
                          ? t("Tanggal tidak valid.", "Invalid date.")
                          : undefined
                      }
                    />
                    <Field
                      id="date-amount"
                      label={t("Jumlah geser", "Shift amount")}
                      hint={t(
                        "Pakai angka negatif untuk mundur, misalnya -7.",
                        "Use a negative number to go back, e.g. -7.",
                      )}
                      error={
                        amountValue.trim() !== "" && !amountValid
                          ? t("Masukkan bilangan bulat.", "Enter a whole number.")
                          : undefined
                      }
                    >
                      <TextInput
                        id="date-amount"
                        type="text"
                        inputMode="numeric"
                        value={amountValue}
                        onChange={(event) => setAmountValue(event.target.value)}
                        placeholder="30"
                      />
                    </Field>
                  </div>
                  <div className="mt-4">
                    <Fieldset legend={t("Satuan", "Unit")}>
                      <RadioChips
                        name="date-unit"
                        label={t("Satuan", "Unit")}
                        value={unit}
                        options={unitOptions}
                        onChange={(value) => setUnit(value as DateShiftUnit)}
                      />
                    </Fieldset>
                  </div>
                </>
              ) : null}

              {mode === "age" ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <DateField
                    id="date-birth"
                    label={t("Tanggal lahir", "Date of birth")}
                    value={birthValue}
                    onChange={setBirthValue}
                    error={
                      invalidBirth
                        ? t("Tanggal tidak valid.", "Invalid date.")
                        : undefined
                    }
                  />
                  <DateField
                    id="date-reference"
                    label={t("Dihitung pada tanggal", "Calculate on date")}
                    value={referenceValue}
                    onChange={setReferenceValue}
                    error={
                      invalidReference
                        ? t("Tanggal tidak valid.", "Invalid date.")
                        : undefined
                    }
                  />
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={setSample}>
                  {t("Contoh", "Sample")}
                </Button>
                {mode === "shift" ? (
                  <Button variant="ghost" size="sm" onClick={setTodayBase}>
                    {t("Pakai hari ini", "Use today")}
                  </Button>
                ) : null}
                {mode === "age" ? (
                  <Button variant="ghost" size="sm" onClick={setTodayReference}>
                    {t("Acuan hari ini", "Reference today")}
                  </Button>
                ) : null}
              </div>
            </div>

            {mode === "difference" && difference ? (
              <section
                aria-labelledby="date-result-heading"
                className={resultCardClass}
              >
                <h2
                  id="date-result-heading"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Hasil selisih", "Difference result")}
                </h2>
                <p
                  className="num mt-2 text-3xl font-bold text-paper-900"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {formatCount(difference.totalDays)}{" "}
                  <span className="text-base font-normal text-paper-600">
                    {t("hari", "days")}
                  </span>
                </p>
                <dl className="mt-3">
                  <ResultRow
                    label={t("Dalam minggu", "In weeks")}
                    value={t(
                      `${formatCount(difference.weeks)} minggu ${formatCount(difference.remainderDays)} hari`,
                      `${formatCount(difference.weeks)} weeks ${formatCount(difference.remainderDays)} days`,
                    )}
                  />
                  <ResultRow
                    label={t("Tahun, bulan, hari", "Years, months, days")}
                    value={t(
                      `${formatCount(difference.years)} tahun ${formatCount(difference.months)} bulan ${formatCount(difference.days)} hari`,
                      `${formatCount(difference.years)} years ${formatCount(difference.months)} months ${formatCount(difference.days)} days`,
                    )}
                  />
                  <ResultRow
                    label={t("Dari", "From")}
                    value={formatLongDate(difference.from, locale)}
                  />
                  <ResultRow
                    label={t("Sampai", "To")}
                    value={formatLongDate(difference.to, locale)}
                  />
                </dl>
                {difference.swapped ? (
                  <p className="mt-3 text-xs leading-relaxed text-paper-600">
                    {t(
                      "Tanggal akhir lebih awal dari tanggal awal, jadi urutannya ditukar otomatis.",
                      "The end date comes before the start date, so the order was swapped automatically.",
                    )}
                  </p>
                ) : null}
              </section>
            ) : null}

            {mode === "difference" && (!start || !end) && !invalidStart && !invalidEnd ? (
              <div className={resultCardClass}>
                <p className="text-sm text-paper-600">
                  {t(
                    "Isi kedua tanggal untuk melihat selisihnya.",
                    "Fill in both dates to see the difference.",
                  )}
                </p>
              </div>
            ) : null}

            {mode === "shift" && shiftResult?.error ? (
              <Alert tone="warning" title={t("Tanggal hasil tidak valid", "Invalid result date")}>
                {shiftResult.error}
              </Alert>
            ) : null}

            {mode === "shift" && shiftResult?.date ? (
              <section
                aria-labelledby="date-result-heading"
                className={resultCardClass}
              >
                <h2
                  id="date-result-heading"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Tanggal hasil", "Resulting date")}
                </h2>
                <p
                  className="num mt-2 text-2xl font-bold text-paper-900"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {formatLongDate(shiftResult.date, locale)}
                </p>
                <dl className="mt-3">
                  <ResultRow
                    label={t("Format ISO", "ISO format")}
                    value={formatIsoDate(shiftResult.date)}
                  />
                  <ResultRow
                    label={t("Hari", "Weekday")}
                    value={weekdayName(weekdayIndex(shiftResult.date), locale)}
                  />
                  <ResultRow
                    label={t("Tanggal awal", "Start date")}
                    value={
                      base
                        ? `${formatIsoDate(base)} (${weekdayName(weekdayIndex(base), locale)})`
                        : "-"
                    }
                  />
                </dl>
              </section>
            ) : null}

            {mode === "shift" && !shiftResult && !invalidBase ? (
              <div className={resultCardClass}>
                <p className="text-sm text-paper-600">
                  {t(
                    "Isi tanggal dan jumlah geser untuk menghitung tanggal baru.",
                    "Fill in a date and a shift amount to calculate a new date.",
                  )}
                </p>
              </div>
            ) : null}

            {mode === "age" && ageResult?.tooEarly ? (
              <Alert tone="warning" title={t("Tanggal acuan terlalu awal", "Reference date is too early")}>
                {t(
                  "Tanggal acuan harus sama atau setelah tanggal lahir.",
                  "The reference date must be on or after the date of birth.",
                )}
              </Alert>
            ) : null}

            {mode === "age" && ageResult && !ageResult.tooEarly && ageResult.result ? (
              <section
                aria-labelledby="date-result-heading"
                className={resultCardClass}
              >
                <h2
                  id="date-result-heading"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Hasil usia", "Age result")}
                </h2>
                <p
                  className="num mt-2 text-2xl font-bold text-paper-900"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {t(
                    `${formatCount(ageResult.result.years)} tahun ${formatCount(ageResult.result.months)} bulan ${formatCount(ageResult.result.days)} hari`,
                    `${formatCount(ageResult.result.years)} years ${formatCount(ageResult.result.months)} months ${formatCount(ageResult.result.days)} days`,
                  )}
                </p>
                <dl className="mt-3">
                  <ResultRow
                    label={t("Total hari", "Total days")}
                    value={formatCount(ageResult.result.totalDays)}
                  />
                  <ResultRow
                    label={t("Total minggu", "Total weeks")}
                    value={formatCount(ageResult.result.totalWeeks)}
                  />
                  <ResultRow
                    label={t("Total bulan", "Total months")}
                    value={formatCount(ageResult.result.totalMonths)}
                  />
                  <ResultRow
                    label={t("Hari lahir", "Birth weekday")}
                    value={weekdayName(ageResult.result.birthWeekday, locale)}
                  />
                  <ResultRow
                    label={t("Ulang tahun berikutnya", "Next birthday")}
                    value={formatLongDate(ageResult.result.nextBirthday, locale)}
                  />
                  <ResultRow
                    label={t("Hari menuju ulang tahun", "Days until next birthday")}
                    value={
                      ageResult.result.birthdayToday
                        ? t("Hari ini!", "Today!")
                        : formatCount(ageResult.result.daysUntilNextBirthday)
                    }
                  />
                </dl>
                {ageResult.result.birthdayToday ? (
                  <div className="mt-3">
                    <Alert tone="success" title={t("Selamat ulang tahun!", "Happy birthday!")}>
                      {t(
                        "Tanggal acuan jatuh tepat pada hari ulang tahun.",
                        "The reference date lands right on the birthday.",
                      )}
                    </Alert>
                  </div>
                ) : null}
              </section>
            ) : null}

            {mode === "age" && !ageResult && !invalidBirth && !invalidReference ? (
              <div className={resultCardClass}>
                <p className="text-sm text-paper-600">
                  {t(
                    "Isi tanggal lahir dan tanggal acuan untuk menghitung usia.",
                    "Fill in a date of birth and a reference date to calculate age.",
                  )}
                </p>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <CalendarDays
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Perhitungan memakai kalender Gregorian, termasuk tahun kabisat, dan hasil ditampilkan dalam hari, minggu, bulan, serta tahun.",
                    "Calculations use the Gregorian calendar, including leap years, and results appear in days, weeks, months, and years.",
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

            <WorkbenchNote>
              {t(
                "Penambahan bulan dan tahun memakai pembulatan akhir bulan: 31 Januari ditambah 1 bulan menjadi 28 atau 29 Februari.",
                "Adding months or years clamps to month end: January 31 plus one month becomes February 28 or 29.",
              )}
            </WorkbenchNote>

            <WorkbenchNote>
              {t(
                "Rentang tanggal yang didukung adalah tahun 1 sampai 9999. Semua perhitungan memakai tengah malam UTC agar bebas perbedaan zona waktu.",
                "Supported dates run from year 1 to 9999. Calculations use UTC midnight so time zones never shift the day.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
