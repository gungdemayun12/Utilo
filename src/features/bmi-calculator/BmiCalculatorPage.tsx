import { Check, Copy, HeartPulse } from "lucide-react";
import { useMemo, useState } from "react";
import {
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import {
  calculateBmi,
  type BmiCategory,
  type BmiResult,
} from "../../lib/utility/bmi";
import { parseDecimal } from "../../lib/utility/discount";

const CATEGORY_COPY: Record<
  BmiCategory,
  { id: string; en: string; tone: "warning" | "success" | "danger" }
> = {
  underweight: { id: "Kurang berat badan", en: "Underweight", tone: "warning" },
  normal: { id: "Berat badan normal", en: "Normal weight", tone: "success" },
  overweight: { id: "Kelebihan berat badan", en: "Overweight", tone: "warning" },
  obese: { id: "Obesitas", en: "Obese", tone: "danger" },
};

function formatNumber(value: number, locale: "id" | "en", digits = 1): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function BmiCalculatorPage() {
  const { locale, t } = useLocale();
  const tool = getTool("bmi-calculator", locale);

  const [weightText, setWeightText] = useState("");
  const [heightText, setHeightText] = useState("");
  const [copied, setCopied] = useState(false);

  const weight = weightText.trim() === "" ? null : parseDecimal(weightText);
  const height = heightText.trim() === "" ? null : parseDecimal(heightText);

  const weightError =
    weightText.trim() !== "" && weight === null
      ? t("Masukkan angka.", "Enter a number.")
      : weight !== null && weight <= 0
        ? t("Berat harus lebih dari 0.", "Weight must be greater than 0.")
        : weight !== null && weight > 1000
          ? t("Berat maksimal 1.000 kg.", "Maximum weight is 1,000 kg.")
          : undefined;

  const heightError =
    heightText.trim() !== "" && height === null
      ? t("Masukkan angka.", "Enter a number.")
      : height !== null && height <= 0
        ? t("Tinggi harus lebih dari 0.", "Height must be greater than 0.")
        : height !== null && height < 30
          ? t("Tinggi minimal 30 cm.", "Minimum height is 30 cm.")
          : height !== null && height > 300
            ? t("Tinggi maksimal 300 cm.", "Maximum height is 300 cm.")
            : undefined;

  const result = useMemo<BmiResult | null>(() => {
    if (
      weight === null ||
      height === null ||
      weightError ||
      heightError
    ) {
      return null;
    }
    return calculateBmi(weight, height);
  }, [weight, height, weightError, heightError]);

  const category = result ? CATEGORY_COPY[result.category] : null;

  async function handleCopy() {
    if (!result || !category) return;
    const text = t(
      `BMI ${formatNumber(result.bmi, locale)}, ${category.id}. Rentang sehat ${formatNumber(result.healthyMin, locale)}-${formatNumber(result.healthyMax, locale)} kg.`,
      `BMI ${formatNumber(result.bmi, locale)}, ${category.en}. Healthy range ${formatNumber(result.healthyMin, locale)}-${formatNumber(result.healthyMax, locale)} kg.`,
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  function handleSample() {
    setWeightText("70");
    setHeightText("175");
    setCopied(false);
  }

  function handleClear() {
    setWeightText("");
    setHeightText("");
    setCopied(false);
  }

  const hasAnyInput = weightText.trim() !== "" || heightText.trim() !== "";

  const summaryItems = [
    {
      label: "BMI",
      value: result ? formatNumber(result.bmi, locale) : "-",
    },
    {
      label: t("Kategori", "Category"),
      value: category ? t(category.id, category.en) : "-",
    },
    {
      label: t("Rentang sehat", "Healthy range"),
      value: result
        ? `${formatNumber(result.healthyMin, locale)} - ${formatNumber(result.healthyMax, locale)} kg`
        : "-",
    },
  ];

  const markerPercent = result
    ? Math.min(100, Math.max(0, ((result.bmi - 14) / (40 - 14)) * 100))
    : 0;

  const advice = result
    ? result.category === "normal"
      ? t(
          "Berat badanmu berada di rentang sehat menurut kategori WHO untuk dewasa.",
          "Your weight is within the healthy range under WHO adult categories.",
        )
      : result.weightToHealthy !== null
        ? result.weightToHealthy > 0
          ? t(
              `Perlu naik sekitar ${formatNumber(result.weightToHealthy, locale)} kg untuk masuk rentang sehat.`,
              `Gaining about ${formatNumber(result.weightToHealthy, locale)} kg would bring you into the healthy range.`,
            )
          : t(
              `Perlu turun sekitar ${formatNumber(Math.abs(result.weightToHealthy), locale)} kg untuk masuk rentang sehat.`,
              `Losing about ${formatNumber(Math.abs(result.weightToHealthy), locale)} kg would bring you into the healthy range.`,
            )
        : null
    : null;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-paper-900">
                  {t("Data tubuh", "Body data")}
                </h2>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={handleSample}>
                    {t("Contoh", "Sample")}
                  </Button>
                  {hasAnyInput ? (
                    <Button variant="ghost" size="sm" onClick={handleClear}>
                      {t("Bersihkan", "Clear")}
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field
                  id="bmi-weight"
                  label={t("Berat badan (kg)", "Weight (kg)")}
                  error={weightError}
                >
                  <TextInput
                    id="bmi-weight"
                    type="text"
                    inputMode="decimal"
                    value={weightText}
                    onChange={(event) => {
                      setWeightText(event.target.value);
                      setCopied(false);
                    }}
                    placeholder="70"
                    aria-invalid={Boolean(weightError)}
                  />
                </Field>
                <Field
                  id="bmi-height"
                  label={t("Tinggi badan (cm)", "Height (cm)")}
                  error={heightError}
                >
                  <TextInput
                    id="bmi-height"
                    type="text"
                    inputMode="decimal"
                    value={heightText}
                    onChange={(event) => {
                      setHeightText(event.target.value);
                      setCopied(false);
                    }}
                    placeholder="175"
                    aria-invalid={Boolean(heightError)}
                  />
                </Field>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-paper-600">
                {t(
                  "Rumus: berat (kg) dibagi kuadrat tinggi (m). Koma atau titik desimal sama-sama diterima.",
                  "Formula: weight (kg) divided by height (m) squared. Comma or dot decimals are both accepted.",
                )}
              </p>
            </div>

            {result && category ? (
              <section
                aria-labelledby="bmi-result-heading"
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2
                      id="bmi-result-heading"
                      className="text-sm font-medium text-paper-900"
                    >
                      {t("Hasil BMI", "BMI result")}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <p
                        className="num text-3xl font-bold text-paper-900"
                        role="status"
                        aria-live="polite"
                        aria-atomic="true"
                      >
                        {formatNumber(result.bmi, locale)}
                      </p>
                      <Badge tone={category.tone}>
                        {t(category.id, category.en)}
                      </Badge>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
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
                </div>

                <div className="mt-4">
                  <div
                    className="relative h-2.5 overflow-hidden rounded-full"
                    role="img"
                    aria-label={t(
                      `Posisi BMI ${formatNumber(result.bmi, locale)} pada skala 14 sampai 40`,
                      `BMI ${formatNumber(result.bmi, locale)} on a scale from 14 to 40`,
                    )}
                  >
                    <div className="flex h-full w-full">
                      <span className="h-full flex-1 bg-warning-500/40" />
                      <span className="h-full flex-1 bg-success-500/60" />
                      <span className="h-full flex-1 bg-warning-500/40" />
                      <span className="h-full flex-1 bg-danger-500/50" />
                    </div>
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-surface bg-paper-900"
                      style={{ left: `${markerPercent}%` }}
                    />
                  </div>
                  <div className="num mt-1 flex justify-between text-[10px] text-paper-500">
                    <span>14</span>
                    <span>{t("Kurang", "Under")}</span>
                    <span>{t("Normal", "Normal")}</span>
                    <span>{t("Lebih", "Over")}</span>
                    <span>{t("Obesitas", "Obese")}</span>
                    <span>40</span>
                  </div>
                </div>

                <dl className="mt-4 divide-y divide-paper-200 rounded-card border border-paper-200 px-3">
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-xs text-paper-600">
                      {t("Rentang berat sehat", "Healthy weight range")}
                    </dt>
                    <dd className="num text-right text-sm text-paper-900">
                      {formatNumber(result.healthyMin, locale)} -{" "}
                      {formatNumber(result.healthyMax, locale)} kg
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-xs text-paper-600">
                      {t("Tinggi dipakai", "Height used")}
                    </dt>
                    <dd className="num text-right text-sm text-paper-900">
                      {formatNumber(result.heightMeters, locale, 2)} m
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-xs text-paper-600">
                      {t("Berat dipakai", "Weight used")}
                    </dt>
                    <dd className="num text-right text-sm text-paper-900">
                      {formatNumber(result.weightKg, locale)} kg
                    </dd>
                  </div>
                </dl>

                {advice ? (
                  <p className="mt-3 text-sm leading-relaxed text-paper-700">
                    {advice}
                  </p>
                ) : null}
              </section>
            ) : null}

            {!hasAnyInput ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <p className="text-sm text-paper-600">
                  {t(
                    "Masukkan berat dan tinggi badan untuk menghitung BMI.",
                    "Enter your weight and height to calculate BMI.",
                  )}
                </p>
              </div>
            ) : null}

            {hasAnyInput && !result && (weightError || heightError) ? (
              <Alert tone="warning" title={t("Periksa isian", "Check the inputs")}>
                {t(
                  "Perbaiki angka yang ditandai agar BMI bisa dihitung.",
                  "Fix the highlighted fields so BMI can be calculated.",
                )}
              </Alert>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <HeartPulse
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "BMI hanya perkiraan kasar dan bukan diagnosis medis. Konsultasikan dengan tenaga kesehatan untuk penilaian yang lebih tepat.",
                    "BMI is a rough estimate, not a medical diagnosis. Talk to a health professional for a proper assessment.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan BMI", "BMI summary")}
              items={summaryItems}
            />

            <WorkbenchNote>
              {t(
                "Kategori dewasa WHO: kurang dari 18,5 kurang berat badan; 18,5-24,9 normal; 25-29,9 kelebihan berat badan; 30 atau lebih obesitas.",
                "WHO adult categories: below 18.5 underweight; 18.5-24.9 normal; 25-29.9 overweight; 30 or above obese.",
              )}
            </WorkbenchNote>

            <WorkbenchNote>
              {t(
                "BMI tidak membedakan massa otot dan lemak, dan kategori dewasa tidak berlaku untuk anak, remaja, ibu hamil, atau atlet.",
                "BMI does not distinguish muscle from fat, and adult categories do not apply to children, teens, pregnant people, or athletes.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
