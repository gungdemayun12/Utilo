import { Info, Maximize2, Plus, Trash2, Wand2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import { ResultCard } from "../../components/tools/ResultCard";
import { SettingsFallbackButton, SettingsSheet } from "../../components/tools/SettingsSheet";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
import { closeWorkbenchSheet } from "../../components/tools/workbenchSheet";
import { WorkbenchNote } from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import {
  Field,
  Fieldset,
  TextInput,
  controlClass,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import { sanitizeFileName } from "../../lib/format/names";
import {
  INVOICE_LIMITS,
  buildInvoice,
  emptyInvoice,
  formatMoney,
  invoiceTotals,
  parseAmount,
  type InvoiceAccent,
  type InvoiceData,
  type InvoiceItem,
  type InvoicePaper,
  type InvoiceTemplate,
} from "../../lib/pdf/invoice";
import type { ResultFile } from "../../lib/types";
import { InvoicePreview, type InvoiceStyleOptions } from "./InvoicePreview";

type InvoiceDraft = {
  data: InvoiceData;
  style: InvoiceStyleOptions;
};

function defaultDraft(): InvoiceDraft {
  return {
    data: emptyInvoice(),
    style: { template: "bersih", paper: "a4", accent: "tinta" },
  };
}

function normalizeDraft(value: unknown): InvoiceDraft {
  const base = defaultDraft();
  if (!value || typeof value !== "object") return base;

  const stored = value as Partial<InvoiceDraft>;
  const data = (stored.data ?? {}) as Partial<InvoiceData>;
  const style = (stored.style ?? {}) as Partial<InvoiceStyleOptions>;
  const items = Array.isArray(data.items) && data.items.length > 0 ? data.items : base.data.items;

  return {
    data: { ...base.data, ...data, items },
    style: { ...base.style, ...style },
  };
}

const TEMPLATE_OPTIONS: {
  value: InvoiceTemplate;
  label: string;
  hint: string;
}[] = [
  { value: "bersih", label: "Bersih", hint: "Minimal tanpa garis tebal" },
  { value: "tegas", label: "Tegas", hint: "Pita warna penuh di atas" },
  { value: "garis", label: "Garis", hint: "Garis aksen di kepala tabel" },
  { value: "klasik", label: "Klasik", hint: "Serif formal, judul terpusat" },
];

const ACCENT_OPTIONS: { value: InvoiceAccent; label: string; hex: string }[] = [
  { value: "tinta", label: "Tinta", hex: "#1c1b18" },
  { value: "hijau", label: "Hijau", hex: "#0f6b4a" },
  { value: "biru", label: "Biru", hex: "#1e3a5f" },
  { value: "marun", label: "Marun", hex: "#7a2b2b" },
];

const PAPER_OPTIONS: { value: InvoicePaper; label: string }[] = [
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

function Panel({
  title,
  description,
  children,
  aside,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-paper-900">{title}</h2>
          {description ? (
            <p className="mt-1 max-w-[60ch] text-xs leading-relaxed text-paper-600">
              {description}
            </p>
          ) : null}
        </div>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Sketsa kecil tata letak agar pilihan template langsung terbaca. */
function LayoutThumb({
  template,
  accent,
}: {
  template: InvoiceTemplate;
  accent: string;
}) {
  return (
    <div className="flex h-16 w-full flex-col overflow-hidden rounded-[5px] border border-paper-300 bg-white">
      {template === "tegas" ? (
        <div
          className="flex h-6 items-center justify-between px-1.5"
          style={{ backgroundColor: accent }}
        >
          <span className="h-1.5 w-8 rounded-full bg-white/80" />
          <span className="h-1.5 w-4 rounded-full bg-white/60" />
        </div>
      ) : template === "klasik" ? (
        <div className="flex h-6 flex-col items-center justify-center gap-1">
          <span className="h-1.5 w-12 rounded-full bg-paper-700" />
          <span className="h-px w-16" style={{ backgroundColor: accent }} />
        </div>
      ) : (
        <div
          className="flex h-6 items-center justify-between px-1.5"
          style={template === "garis" ? { borderTop: `3px solid ${accent}` } : undefined}
        >
          <span className="h-1.5 w-10 rounded-full bg-paper-700" />
          <span className="h-1.5 w-5 rounded-full" style={{ backgroundColor: accent }} />
        </div>
      )}
      <div className="flex-1 space-y-1 p-1.5">
        <div className="h-px w-full bg-paper-200" />
        <div className="h-1 w-3/4 rounded-full bg-paper-200" />
        <div className="h-1 w-2/3 rounded-full bg-paper-200" />
        <div className="mt-1 flex justify-end">
          <span
            className="h-1.5 w-8 rounded-full"
            style={{ backgroundColor: accent, opacity: 0.7 }}
          />
        </div>
      </div>
    </div>
  );
}

export function InvoicePage() {
  const { locale, t } = useLocale();
  const tool = getTool("invoice", locale);
  const job = useJob<ResultFile>();

  useEffect(() => {
    if (job.result) closeWorkbenchSheet();
  }, [job.result]);

  const [stored, setStored] = useStoredState<InvoiceDraft>(
    "utilo:invoice:draft",
    defaultDraft(),
  );
  const draft = useMemo(() => normalizeDraft(stored), [stored]);

  const [resetArmed, setResetArmed] = useState(false);
  const previewDialogRef = useRef<HTMLDialogElement>(null);

  const processing = job.isProcessing;
  const nameReady = draft.data.businessName.trim().length > 0;
  const disabled = processing || !nameReady;

  const activeItemCount = draft.data.items.filter(
    (item) => item.description.trim().length > 0 || parseAmount(item.price) !== 0,
  ).length;
  const totals = invoiceTotals(draft.data);
  const accentHex =
    ACCENT_OPTIONS.find((option) => option.value === draft.style.accent)?.hex ??
    "#1c1b18";
  const templateLabel =
    draft.style.template === "tegas"
      ? t("Tegas", "Bold")
      : draft.style.template === "garis"
        ? t("Garis", "Lines")
        : draft.style.template === "klasik"
          ? t("Klasik", "Classic")
          : t("Bersih", "Clean");

  function patch(updater: (current: InvoiceDraft) => InvoiceDraft) {
    setStored((current) => updater(normalizeDraft(current)));
    if (job.result) job.reset();
  }

  function setField<K extends keyof InvoiceData>(key: K, value: InvoiceData[K]) {
    patch((current) => ({ ...current, data: { ...current.data, [key]: value } }));
  }

  function setStyle<K extends keyof InvoiceStyleOptions>(
    key: K,
    value: InvoiceStyleOptions[K],
  ) {
    patch((current) => ({
      ...current,
      style: { ...current.style, [key]: value },
    }));
  }

  function setItem(index: number, field: keyof InvoiceItem, value: string) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        items: current.data.items.map((item, position) =>
          position === index ? { ...item, [field]: value } : item,
        ),
      },
    }));
  }

  function addItem() {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        items: [...current.data.items, { description: "", quantity: "1", price: "" }],
      },
    }));
  }

  function removeItem(index: number) {
    patch((current) => ({
      ...current,
      data: {
        ...current.data,
        items: current.data.items.filter((_, position) => position !== index),
      },
    }));
  }

  function handleResetDraft() {
    if (!resetArmed) {
      setResetArmed(true);
      return;
    }
    setStored(defaultDraft());
    setResetArmed(false);
    job.reset();
  }

  function handleBuild() {
    if (disabled) return;

    void job.run(async (signal, report) => {
      const result = await buildInvoice(
        draft.data,
        { ...draft.style, signal },
        report,
      );

      const name = draft.data.businessName.trim();
      const number = draft.data.invoiceNumber.trim();

      return {
        name: sanitizeFileName(
          `${name} - Invoice${number ? ` ${number}` : ""}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman, layout ${templateLabel}${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} karakter disederhanakan` : ""}.`,
          `${formatCount(result.pages)} pages, ${templateLabel} layout${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} characters simplified` : ""}.`,
        ),
      } satisfies ResultFile;
    });
  }

  return (
    <ToolPage tool={tool}>
      <div className="space-y-4 md:space-y-5">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,390px)] lg:items-start lg:gap-x-8 lg:gap-y-5">
          <SettingsSheet previewSelector="#pratinjau-faktur">
            <section className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-medium text-paper-900">
                {t("Pilih tata letak", "Choose a layout")}
              </h2>
              <p className="mt-1 max-w-[62ch] text-xs leading-relaxed text-paper-600">
                {t(
                  "Empat tata letak siap pakai. Pratinjau di samping mengikuti pilihan ini, termasuk warna aksen dan ukuran kertas.",
                  "Four ready-made layouts. The preview follows these choices, including the accent colour and paper size.",
                )}
              </p>
            </div>
            <a
              href="#pratinjau-faktur"
              className="link-quiet inline-flex min-h-8 items-center text-sm lg:hidden"
            >
              {t("Lihat pratinjau", "See preview")}
            </a>
          </div>

          <Fieldset
            legend={t("Tata letak", "Layout")}
            className="mt-4"
            hint={t(
              "Ketuk salah satu kartu untuk menerapkannya.",
              "Tap a card to apply it.",
            )}
          >
            <div
              role="radiogroup"
              aria-label={t("Tata letak faktur", "Invoice layout")}
              className="grid grid-cols-2 gap-3 sm:grid-cols-4"
            >
              {TEMPLATE_OPTIONS.map((option) => {
                const active = draft.style.template === option.value;
                return (
                  <label
                    key={option.value}
                    className={[
                      "flex cursor-pointer flex-col gap-2 rounded-card border p-2.5 transition-colors duration-150",
                      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
                      active
                        ? "border-accent-500 bg-accent-50"
                        : "border-paper-300 bg-surface hover:border-paper-500 hover:bg-paper-50",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="invoice-template"
                      value={option.value}
                      checked={active}
                      onChange={() => setStyle("template", option.value)}
                      className="sr-only"
                      disabled={processing}
                    />
                    <LayoutThumb template={option.value} accent={accentHex} />
                    <span className="text-[13px] font-medium text-paper-900">
                      {option.label}
                    </span>
                    <span className="-mt-1 text-[11px] leading-snug text-paper-500">
                      {option.hint}
                    </span>
                  </label>
                );
              })}
            </div>
          </Fieldset>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Fieldset legend={t("Warna aksen", "Accent colour")}>
              <div
                role="radiogroup"
                aria-label={t("Warna aksen", "Accent colour")}
                className="flex flex-wrap gap-2"
              >
                {ACCENT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={[
                      "flex h-11 cursor-pointer items-center gap-2 rounded-control border px-3 text-sm transition-colors",
                      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
                      draft.style.accent === option.value
                        ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
                        : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="invoice-accent"
                      value={option.value}
                      checked={draft.style.accent === option.value}
                      onChange={() => setStyle("accent", option.value)}
                      className="sr-only"
                      disabled={processing}
                    />
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: option.hex }}
                    />
                    <span className="num text-[13px]">{option.label}</span>
                  </label>
                ))}
              </div>
            </Fieldset>

            <Fieldset legend={t("Ukuran kertas", "Paper size")}>
              <div
                role="radiogroup"
                aria-label={t("Ukuran kertas", "Paper size")}
                className="flex flex-wrap gap-2"
              >
                {PAPER_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={[
                      "flex h-11 cursor-pointer items-center rounded-control border px-3 text-sm transition-colors",
                      "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
                      draft.style.paper === option.value
                        ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
                        : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      name="invoice-paper"
                      value={option.value}
                      checked={draft.style.paper === option.value}
                      onChange={() => setStyle("paper", option.value)}
                      className="sr-only"
                      disabled={processing}
                    />
                    <span className="num text-[13px]">{option.label}</span>
                  </label>
                ))}
              </div>
            </Fieldset>
          </div>
            </section>

            <div className="min-w-0 space-y-4 lg:col-span-1 lg:row-start-2">
            <Panel
              title={t("Pengirim", "Sender")}
              description={t(
                "Nama usaha atau namamu. Baris kedua bisa diisi alamat, telepon, atau email.",
                "Your business or your name. The second field can hold the address, phone, or email.",
              )}
            >
              <div className="grid gap-4">
                <Field
                  id="inv-business"
                  label={t("Nama usaha atau pengirim", "Business or sender name")}
                >
                  <TextInput
                    id="inv-business"
                    value={draft.data.businessName}
                    maxLength={INVOICE_LIMITS.name}
                    onChange={(event) => setField("businessName", event.target.value)}
                    placeholder={t("Toko Berkah Jaya", "Northwind Studio")}
                    autoComplete="organization"
                    disabled={processing}
                  />
                </Field>
                <Field
                  id="inv-business-detail"
                  label={t("Alamat dan kontak", "Address and contact")}
                  hint={t(
                    "Satu baris per keterangan.",
                    "One line per detail.",
                  )}
                >
                  <textarea
                    id="inv-business-detail"
                    value={draft.data.businessDetail}
                    rows={3}
                    maxLength={INVOICE_LIMITS.detail}
                    onChange={(event) => setField("businessDetail", event.target.value)}
                    placeholder={t(
                      "Jl. Melati No. 12, Bandung\n0812 3456 7890\ntoko@email.com",
                      "12 Rose Lane, Bandung\n0812 3456 7890\nshop@email.com",
                    )}
                    disabled={processing}
                    className={`${controlClass} min-h-[88px] resize-y py-2 leading-relaxed`}
                  />
                </Field>
              </div>
            </Panel>

            <Panel
              title={t("Ditagihkan kepada", "Bill to")}
              description={t(
                "Nama pelanggan atau perusahaan penerima faktur.",
                "The customer or company receiving the invoice.",
              )}
            >
              <div className="grid gap-4">
                <Field id="inv-client" label={t("Nama klien", "Client name")}>
                  <TextInput
                    id="inv-client"
                    value={draft.data.clientName}
                    maxLength={INVOICE_LIMITS.name}
                    onChange={(event) => setField("clientName", event.target.value)}
                    placeholder={t("PT Contoh Sejahtera", "Acme Trading")}
                    disabled={processing}
                  />
                </Field>
                <Field
                  id="inv-client-detail"
                  label={t("Alamat dan kontak klien", "Client address and contact")}
                  hint={t("Satu baris per keterangan.", "One line per detail.")}
                >
                  <textarea
                    id="inv-client-detail"
                    value={draft.data.clientDetail}
                    rows={3}
                    maxLength={INVOICE_LIMITS.detail}
                    onChange={(event) => setField("clientDetail", event.target.value)}
                    placeholder={t(
                      "Jl. Kenanga No. 4, Jakarta\n021 555 0199",
                      "44 Oak Avenue, Jakarta\n021 555 0199",
                    )}
                    disabled={processing}
                    className={`${controlClass} min-h-[88px] resize-y py-2 leading-relaxed`}
                  />
                </Field>
              </div>
            </Panel>

            <Panel
              title={t("Detail faktur", "Invoice details")}
              description={t(
                "Nomor, tanggal terbit, dan jatuh tempo. Nomor faktur bebas kamu tentukan.",
                "Number, issue date, and due date. The invoice number is up to you.",
              )}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="inv-number" label={t("Nomor faktur", "Invoice number")}>
                  <TextInput
                    id="inv-number"
                    value={draft.data.invoiceNumber}
                    maxLength={INVOICE_LIMITS.number}
                    onChange={(event) => setField("invoiceNumber", event.target.value)}
                    placeholder="INV-2026-001"
                    disabled={processing}
                  />
                </Field>
                <Field
                  id="inv-currency"
                  label={t("Mata uang", "Currency")}
                  hint={t(
                    "Tulis kode atau simbol, misalnya Rp atau USD.",
                    "Use a code or symbol, such as Rp or USD.",
                  )}
                >
                  <TextInput
                    id="inv-currency"
                    value={draft.data.currency}
                    maxLength={INVOICE_LIMITS.currency}
                    onChange={(event) => setField("currency", event.target.value)}
                    placeholder="Rp"
                    disabled={processing}
                  />
                </Field>
                <Field id="inv-issue" label={t("Tanggal terbit", "Issue date")}>
                  <TextInput
                    id="inv-issue"
                    type="date"
                    value={draft.data.issueDate}
                    onChange={(event) => setField("issueDate", event.target.value)}
                    disabled={processing}
                  />
                </Field>
                <Field id="inv-due" label={t("Jatuh tempo", "Due date")}>
                  <TextInput
                    id="inv-due"
                    type="date"
                    value={draft.data.dueDate}
                    onChange={(event) => setField("dueDate", event.target.value)}
                    disabled={processing}
                  />
                </Field>
              </div>
            </Panel>

            <Panel
              title={t("Rincian", "Line items")}
              description={t(
                "Nama barang atau jasa, jumlah, dan harga satuan. Total dihitung otomatis.",
                "Item or service, quantity, and unit price. The amount is calculated for you.",
              )}
              aside={
                <span className="num text-[11px] text-paper-500">
                  {draft.data.items.length} / {INVOICE_LIMITS.items}
                </span>
              }
            >
              <div className="space-y-3">
                {draft.data.items.map((item, index) => (
                  <div
                    key={`item-${index}`}
                    className="rounded-card border border-paper-200 bg-paper-50 p-3 md:p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="num text-[11px] tracking-wide text-paper-500">
                        {t("Rincian", "Item")} {String(index + 1).padStart(2, "0")}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(index)}
                        disabled={processing || draft.data.items.length === 1}
                        aria-label={t(
                          `Hapus rincian ${index + 1}`,
                          `Remove item ${index + 1}`,
                        )}
                        icon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        {t("Hapus", "Remove")}
                      </Button>
                    </div>

                    <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,88px)_minmax(0,1fr)]">
                      <Field
                        id={`inv-item-desc-${index}`}
                        label={t("Deskripsi", "Description")}
                      >
                        <TextInput
                          id={`inv-item-desc-${index}`}
                          value={item.description}
                          maxLength={90}
                          onChange={(event) =>
                            setItem(index, "description", event.target.value)
                          }
                          placeholder={t("Desain logo", "Logo design")}
                          disabled={processing}
                        />
                      </Field>
                      <Field id={`inv-item-qty-${index}`} label={t("Jumlah", "Qty")}>
                        <TextInput
                          id={`inv-item-qty-${index}`}
                          inputMode="decimal"
                          value={item.quantity}
                          maxLength={12}
                          onChange={(event) =>
                            setItem(index, "quantity", event.target.value)
                          }
                          placeholder="1"
                          disabled={processing}
                        />
                      </Field>
                      <Field
                        id={`inv-item-price-${index}`}
                        label={t("Harga satuan", "Unit price")}
                      >
                        <TextInput
                          id={`inv-item-price-${index}`}
                          inputMode="decimal"
                          value={item.price}
                          maxLength={18}
                          onChange={(event) =>
                            setItem(index, "price", event.target.value)
                          }
                          placeholder="150000"
                          disabled={processing}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={addItem}
                  disabled={processing || draft.data.items.length >= INVOICE_LIMITS.items}
                  icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {t("Tambah rincian", "Add item")}
                </Button>
              </div>
            </Panel>

            <Panel
              title={t("Pajak dan diskon", "Tax and discount")}
              description={t(
                "Kosongkan bila tidak dipakai. Diskon dihitung sebelum pajak.",
                "Leave blank if unused. Discount is applied before tax.",
              )}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  id="inv-discount"
                  label={t("Diskon", "Discount")}
                  hint={t(
                    "Nilai potongan, bukan persen.",
                    "A fixed amount, not a percentage.",
                  )}
                >
                  <TextInput
                    id="inv-discount"
                    inputMode="decimal"
                    value={draft.data.discount}
                    maxLength={18}
                    onChange={(event) => setField("discount", event.target.value)}
                    placeholder="50000"
                    disabled={processing}
                  />
                </Field>
                <Field
                  id="inv-tax"
                  label={t("Pajak (%)", "Tax (%)")}
                  hint={t("Contoh: 11 untuk PPN 11%.", "Example: 11 for 11% VAT.")}
                >
                  <TextInput
                    id="inv-tax"
                    inputMode="decimal"
                    value={draft.data.taxPercent}
                    maxLength={6}
                    onChange={(event) => setField("taxPercent", event.target.value)}
                    placeholder="11"
                    disabled={processing}
                  />
                </Field>
              </div>

              <dl className="mt-4 space-y-1.5 border-t border-paper-200 pt-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-paper-600">{t("Subtotal", "Subtotal")}</dt>
                  <dd className="num text-paper-800">
                    {formatMoney(totals.subtotal, draft.data.currency)}
                  </dd>
                </div>
                {totals.discount > 0 ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-paper-600">{t("Diskon", "Discount")}</dt>
                    <dd className="num text-paper-800">
                      - {formatMoney(totals.discount, draft.data.currency)}
                    </dd>
                  </div>
                ) : null}
                {totals.tax > 0 ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-paper-600">{t("Pajak", "Tax")}</dt>
                    <dd className="num text-paper-800">
                      {formatMoney(totals.tax, draft.data.currency)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3 border-t border-paper-200 pt-2">
                  <dt className="font-medium text-paper-900">{t("Total", "Total")}</dt>
                  <dd className="num font-medium text-accent-700">
                    {formatMoney(totals.total, draft.data.currency)}
                  </dd>
                </div>
              </dl>
            </Panel>

            <Panel
              title={t("Catatan", "Notes")}
              description={t(
                "Syarat pembayaran, nomor rekening, atau ucapan terima kasih.",
                "Payment terms, bank details, or a thank-you note.",
              )}
            >
              <div className="grid gap-4">
                <Field id="inv-notes" label={t("Catatan faktur", "Invoice notes")}>
                  <textarea
                    id="inv-notes"
                    value={draft.data.notes}
                    rows={3}
                    maxLength={INVOICE_LIMITS.notes}
                    onChange={(event) => setField("notes", event.target.value)}
                    placeholder={t(
                      "Pembayaran ke BCA 1234567890 a.n. Toko Berkah Jaya. Mohon transfer dalam 7 hari.",
                      "Pay to BCA 1234567890 under Northwind Studio. Please transfer within 7 days.",
                    )}
                    disabled={processing}
                    className={`${controlClass} min-h-[88px] resize-y py-2 leading-relaxed`}
                  />
                </Field>
                <Field
                  id="inv-footer"
                  label={t("Teks kaki halaman", "Footer note")}
                  hint={t(
                    "Tampil kecil di bagian bawah setiap halaman.",
                    "Shown small at the bottom of every page.",
                  )}
                >
                  <TextInput
                    id="inv-footer"
                    value={draft.data.footerNote}
                    maxLength={INVOICE_LIMITS.footerNote}
                    onChange={(event) => setField("footerNote", event.target.value)}
                    placeholder={t("Terima kasih atas kepercayaan Anda.", "Thank you for your business.")}
                    disabled={processing}
                  />
                </Field>
              </div>
            </Panel>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t(
                      "Isian faktur tersimpan otomatis sebagai draf agar tidak hilang saat halaman ditutup. File PDF dibuat saat kamu menekan tombol.",
                      "Your invoice details are saved automatically as a draft so they survive a page reload. The PDF is built when you press the button.",
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                      variant={resetArmed ? "danger" : "secondary"}
                      size="sm"
                      onClick={handleResetDraft}
                      disabled={processing}
                    >
                      {resetArmed
                        ? t("Ya, hapus semua isian", "Yes, clear everything")
                        : t("Hapus draf", "Clear draft")}
                    </Button>
                    {resetArmed ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setResetArmed(false)}
                      >
                        {t("Batal", "Cancel")}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
          </SettingsSheet>

          <aside className="min-w-0 space-y-4 lg:col-start-2 lg:row-start-2 lg:sticky lg:top-24 lg:self-start">
            <div
              id="pratinjau-faktur"
              className="scroll-mt-24 rounded-panel border border-paper-200 bg-surface p-3 shadow-card md:p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <p className="num text-[11px] tracking-wide text-paper-500">
                  {t("Pratinjau", "Preview")}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden lg:inline-flex"
                  onClick={() => previewDialogRef.current?.showModal()}
                  icon={<Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {t("Perbesar", "Enlarge")}
                </Button>
              </div>
              <InvoicePreview data={draft.data} options={draft.style} />
            </div>

            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menyusun faktur", "Building invoice")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleBuild}
                  disabled={disabled}
                  icon={<Wand2 className="h-4 w-4" aria-hidden="true" />}
                >
                  {job.result
                    ? t("Buat ulang PDF", "Rebuild PDF")
                    : t("Buat PDF faktur", "Create invoice PDF")}
                </Button>
              )}

              {!nameReady ? (
                <WorkbenchNote>
                  {t(
                    "Isi nama usaha atau pengirim untuk mulai membuat faktur.",
                    "Enter your business or sender name to start building the invoice.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Layout ${templateLabel}, ${formatCount(activeItemCount)} rincian, total ${formatMoney(totals.total, draft.data.currency)}.`,
                    `${templateLabel} layout, ${formatCount(activeItemCount)} items, total ${formatMoney(totals.total, draft.data.currency)}.`,
                  )}
                </WorkbenchNote>
              )}

              {job.error ? (
                <div className="mt-4">
                  <ErrorAlerts errors={[job.error]} onDismiss={job.reset} />
                </div>
              ) : null}

              {job.status === "cancelled" ? (
                <div className="mt-4">
                  <Alert tone="info" title={t("Proses dihentikan", "Processing stopped")}>
                    {t(
                      "Isian faktur tetap utuh dan bisa diproses ulang.",
                      "Your invoice details are intact and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </div>
          </aside>
        </div>

        {job.result ? (
          <div className="mt-2 scroll-mt-24 md:mt-4">
            <ResultCard
              heading={t("Faktur siap diunduh", "Invoice ready to download")}
              result={job.result}
              onAgain={job.reset}
              onClear={job.reset}
            />
          </div>
        ) : null}
      </div>

      {!processing && !job.result ? (
        <StickyActionBar
          countLabel={
            nameReady
              ? t(
                  `${draft.data.businessName.trim()} · ${formatCount(activeItemCount)} rincian`,
                  `${draft.data.businessName.trim()} · ${formatCount(activeItemCount)} items`,
                )
              : t("Isi nama usaha terlebih dahulu", "Enter your business name first")
          }
          buttonLabel={t("Buat PDF", "Create PDF")}
          onClick={handleBuild}
          disabled={disabled}
        />
      ) : null}

      <SettingsFallbackButton />

      <dialog
        ref={previewDialogRef}
        aria-label={t("Pratinjau faktur", "Invoice preview")}
        onClick={(event) => {
          if (event.target === previewDialogRef.current) {
            previewDialogRef.current?.close();
          }
        }}
        className="m-auto w-[calc(100vw-1.5rem)] max-w-[860px] rounded-panel border border-paper-300 bg-paper-50 p-0 text-paper-900 shadow-dialog backdrop:bg-paper-900/60"
      >
        <div className="flex items-center justify-between gap-3 border-b border-paper-200 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-paper-900">
              {t("Pratinjau faktur", "Invoice preview")}
            </p>
            <p className="num mt-0.5 text-[11px] text-paper-500">
              {draft.style.paper === "f4"
                ? "F4"
                : draft.style.paper === "letter"
                  ? "Letter"
                  : "A4"}{" "}
              · {t("mendekati ukuran cetak", "close to print size")}
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => previewDialogRef.current?.close()}
            icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {t("Tutup", "Close")}
          </Button>
        </div>
        <div className="max-h-[76vh] overflow-auto p-3 md:p-4">
          <div className="mx-auto w-full max-w-[794px]">
            <InvoicePreview data={draft.data} options={draft.style} />
          </div>
        </div>
      </dialog>
    </ToolPage>
  );
}
