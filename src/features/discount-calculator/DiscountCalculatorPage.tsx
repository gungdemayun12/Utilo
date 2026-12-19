import { BadgePercent, Check, Copy } from "lucide-react";
import { useMemo, useState } from "react";
import {
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import {
  calculateDiscount,
  parseDecimal,
  type DiscountResult,
} from "../../lib/utility/discount";

function formatNumber(value: number, locale: "id" | "en", maxDigits = 2): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "id-ID", {
    maximumFractionDigits: maxDigits,
  }).format(value);
}

function formatPercentValue(value: number, locale: "id" | "en"): string {
  return `${formatNumber(value, locale, 2)}%`;
}

export function DiscountCalculatorPage() {
  const { locale, t } = useLocale();
  const tool = getTool("discount-calculator", locale);

  const [priceText, setPriceText] = useState("");
  const [discountText, setDiscountText] = useState("");
  const [extraText, setExtraText] = useState("");
  const [taxText, setTaxText] = useState("");
  const [copied, setCopied] = useState(false);

  const price = priceText.trim() === "" ? null : parseDecimal(priceText);
  const discount =
    discountText.trim() === "" ? 0 : parseDecimal(discountText);
  const extra = extraText.trim() === "" ? 0 : parseDecimal(extraText);
  const tax = taxText.trim() === "" ? 0 : parseDecimal(taxText);

  const priceError =
    priceText.trim() !== "" && price === null
      ? t("Masukkan angka.", "Enter a number.")
      : price !== null && price < 0
        ? t("Harga tidak boleh negatif.", "Price cannot be negative.")
        : undefined;
  const discountError =
    discountText.trim() !== "" && discount === null
      ? t("Masukkan angka.", "Enter a number.")
      : discount !== null && (discount < 0 || discount > 100)
        ? t("Persentase harus 0-100.", "Percentage must be 0-100.")
        : undefined;
  const extraError =
    extraText.trim() !== "" && extra === null
      ? t("Masukkan angka.", "Enter a number.")
      : extra !== null && (extra < 0 || extra > 100)
        ? t("Persentase harus 0-100.", "Percentage must be 0-100.")
        : undefined;
  const taxError =
    taxText.trim() !== "" && tax === null
      ? t("Masukkan angka.", "Enter a number.")
      : tax !== null && (tax < 0 || tax > 100)
        ? t("Pajak harus 0-100.", "Tax must be 0-100.")
        : undefined;

  const result = useMemo<DiscountResult | null>(() => {
    if (
      price === null ||
      price < 0 ||
      discount === null ||
      extra === null ||
      tax === null ||
      priceError ||
      discountError ||
      extraError ||
      taxError
    ) {
      return null;
    }
    return calculateDiscount({
      price,
      discountPercent: discount,
      extraPercent: extra,
      taxPercent: tax,
    });
  }, [
    price,
    discount,
    extra,
    tax,
    priceError,
    discountError,
    extraError,
    taxError,
  ]);

  async function handleCopy() {
    if (!result) return;
    const text = t(
      `Harga akhir: ${formatNumber(result.finalPrice, locale)}. Total hemat: ${formatNumber(result.totalSaved, locale)}.`,
      `Final price: ${formatNumber(result.finalPrice, locale)}. Total saved: ${formatNumber(result.totalSaved, locale)}.`,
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
    setPriceText("250000");
    setDiscountText("20");
    setExtraText("10");
    setTaxText("11");
    setCopied(false);
  }

  function handleClear() {
    setPriceText("");
    setDiscountText("");
    setExtraText("");
    setTaxText("");
    setCopied(false);
  }

  const summaryItems = [
    {
      label: t("Harga awal", "Original price"),
      value: result ? formatNumber(result.originalPrice, locale) : "-",
    },
    {
      label: t("Harga akhir", "Final price"),
      value: result ? formatNumber(result.finalPrice, locale) : "-",
    },
    {
      label: t("Total hemat", "Total saved"),
      value: result ? formatNumber(result.totalSaved, locale) : "-",
    },
    {
      label: t("Diskon efektif", "Effective discount"),
      value: result ? formatPercentValue(result.totalDiscountPercent, locale) : "-",
    },
  ];

  const rows = result
    ? [
        {
          label: t("Harga awal", "Original price"),
          value: formatNumber(result.originalPrice, locale),
        },
        {
          label: t(
            `Diskon ${formatPercentValue(discount ?? 0, locale)}`,
            `Discount ${formatPercentValue(discount ?? 0, locale)}`,
          ),
          value: `- ${formatNumber(result.firstSaving, locale)}`,
        },
        {
          label: t("Setelah diskon utama", "After main discount"),
          value: formatNumber(result.afterFirst, locale),
        },
        {
          label: t(
            `Diskon tambahan ${formatPercentValue(extra ?? 0, locale)}`,
            `Extra discount ${formatPercentValue(extra ?? 0, locale)}`,
          ),
          value: `- ${formatNumber(result.extraSaving, locale)}`,
        },
        {
          label: t("Subtotal setelah diskon", "Subtotal after discounts"),
          value: formatNumber(result.afterExtra, locale),
        },
        {
          label: t(
            `Pajak ${formatPercentValue(tax ?? 0, locale)}`,
            `Tax ${formatPercentValue(tax ?? 0, locale)}`,
          ),
          value: `+ ${formatNumber(result.taxAmount, locale)}`,
        },
      ]
    : [];

  const hasAnyInput =
    priceText.trim() !== "" ||
    discountText.trim() !== "" ||
    extraText.trim() !== "" ||
    taxText.trim() !== "";

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-paper-900">
                  {t("Rincian harga", "Price details")}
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

              <div className="mt-3 space-y-4">
                <Field
                  id="discount-price"
                  label={t("Harga awal", "Original price")}
                  error={priceError}
                >
                  <TextInput
                    id="discount-price"
                    type="text"
                    inputMode="decimal"
                    value={priceText}
                    onChange={(event) => {
                      setPriceText(event.target.value);
                      setCopied(false);
                    }}
                    placeholder="250000"
                    aria-invalid={Boolean(priceError)}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    id="discount-percent"
                    label={t("Diskon utama (%)", "Main discount (%)")}
                    error={discountError}
                  >
                    <TextInput
                      id="discount-percent"
                      type="text"
                      inputMode="decimal"
                      value={discountText}
                      onChange={(event) => {
                        setDiscountText(event.target.value);
                        setCopied(false);
                      }}
                      placeholder="20"
                      aria-invalid={Boolean(discountError)}
                    />
                  </Field>
                  <Field
                    id="discount-extra"
                    label={t("Diskon tambahan (%)", "Extra discount (%)")}
                    error={extraError}
                  >
                    <TextInput
                      id="discount-extra"
                      type="text"
                      inputMode="decimal"
                      value={extraText}
                      onChange={(event) => {
                        setExtraText(event.target.value);
                        setCopied(false);
                      }}
                      placeholder="10"
                      aria-invalid={Boolean(extraError)}
                    />
                  </Field>
                  <Field
                    id="discount-tax"
                    label={t("Pajak (%)", "Tax (%)")}
                    error={taxError}
                  >
                    <TextInput
                      id="discount-tax"
                      type="text"
                      inputMode="decimal"
                      value={taxText}
                      onChange={(event) => {
                        setTaxText(event.target.value);
                        setCopied(false);
                      }}
                      placeholder="11"
                      aria-invalid={Boolean(taxError)}
                    />
                  </Field>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-paper-600">
                {t(
                  "Diskon tambahan dihitung dari harga setelah diskon utama (bertumpuk), bukan dijumlahkan langsung. Koma dan titik desimal sama-sama diterima.",
                  "The extra discount applies to the price after the main discount (stacked), not added on top of it. Both comma and dot decimals are accepted.",
                )}
              </p>
            </div>

            {result ? (
              <section
                aria-labelledby="discount-result-heading"
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2
                      id="discount-result-heading"
                      className="text-sm font-medium text-paper-900"
                    >
                      {t("Harga akhir", "Final price")}
                    </h2>
                    <p
                      className="num mt-1 text-3xl font-bold text-paper-900"
                      role="status"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {formatNumber(result.finalPrice, locale)}
                    </p>
                    <p className="num mt-2 text-xs text-paper-500">
                      {t(
                        `Hemat ${formatNumber(result.totalSaved, locale)} (${formatPercentValue(result.totalDiscountPercent, locale)}) sebelum pajak.`,
                        `Save ${formatNumber(result.totalSaved, locale)} (${formatPercentValue(result.totalDiscountPercent, locale)}) before tax.`,
                      )}
                    </p>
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

                <dl className="mt-4 divide-y divide-paper-200 rounded-card border border-paper-200 px-3">
                  {rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline justify-between gap-3 py-2"
                    >
                      <dt className="text-xs text-paper-600">{row.label}</dt>
                      <dd className="num text-right text-sm text-paper-900">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-3 py-2">
                    <dt className="text-sm font-medium text-paper-900">
                      {t("Harga akhir", "Final price")}
                    </dt>
                    <dd className="num text-right text-sm font-semibold text-paper-900">
                      {formatNumber(result.finalPrice, locale)}
                    </dd>
                  </div>
                </dl>
              </section>
            ) : null}

            {!hasAnyInput ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <p className="text-sm text-paper-600">
                  {t(
                    "Masukkan harga untuk mulai menghitung harga setelah diskon.",
                    "Enter a price to calculate the discounted total.",
                  )}
                </p>
              </div>
            ) : null}

            {hasAnyInput && !result && (priceError || discountError || extraError || taxError) ? (
              <Alert tone="warning" title={t("Periksa isian", "Check the inputs")}>
                {t(
                  "Perbaiki angka yang ditandai agar hasil bisa dihitung.",
                  "Fix the highlighted fields so the result can be calculated.",
                )}
              </Alert>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <BadgePercent
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Hitungan berjalan di browser dan tidak dikirim ke mana pun. Hasil pembulatan ditampilkan maksimal dua angka desimal.",
                    "The calculation runs in your browser and is never sent anywhere. Results are shown with up to two decimal places.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan diskon", "Discount summary")}
              items={summaryItems}
            />

            <WorkbenchNote>
              {t(
                "Contoh: harga 250.000 dengan diskon 20% lalu diskon tambahan 10% menjadi 180.000 sebelum pajak.",
                "Example: a price of 250,000 with a 20% discount then an extra 10% becomes 180,000 before tax.",
              )}
            </WorkbenchNote>

            <WorkbenchNote>
              {t(
                "Pajak dihitung dari subtotal setelah semua diskon. Kosongkan diskon tambahan atau pajak jika tidak ada.",
                "Tax is calculated from the subtotal after all discounts. Leave extra discount or tax empty when not applicable.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
