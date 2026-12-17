import { providerName } from "../../lib/format/names";
import { Download, QrCode, ShieldCheck } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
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
import { controlClass, Field, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { AppError } from "../../lib/errors/AppError";
import { formatBytes } from "../../lib/format/bytes";
import { sanitizeFileName } from "../../lib/format/names";
import { downloadBlob } from "../../lib/fs/download";
import { canvasToBlob } from "../../lib/image/encode";
import { tPick } from "../../lib/i18n/locale";

type ErrorCorrection = "L" | "M" | "Q" | "H";

type QrResult = {
  text: string;
  size: number;
  ecc: ErrorCorrection;
  margin: number;
  pngBlob: Blob;
  svgBlob: Blob;
  pngName: string;
  svgName: string;
};

const SIZE_OPTIONS = [
  { value: "256", label: "256 px" },
  { value: "512", label: "512 px" },
  { value: "1024", label: "1024 px" },
];

const ECC_OPTIONS: { value: ErrorCorrection; label: string }[] = [
  { value: "L", label: "L (7%)" },
  { value: "M", label: "M (15%)" },
  { value: "Q", label: "Q (25%)" },
  { value: "H", label: "H (30%)" },
];

const MARGIN_OPTIONS = [
  { value: "0", label: "0" },
  { value: "2", label: "2" },
  { value: "4", label: "4" },
  { value: "6", label: "6" },
];

const QR_COLORS = {
  dark: "#111111ff",
  light: "#ffffffff",
};

function makeQrStem(text: string): string {
  const cleaned = text
    .replace(/^https?:\/\//i, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return cleaned ? `qr-${cleaned}` : "qr-code";
}

export function QrCodePage() {
  const { locale, t } = useLocale();
  const tool = getTool("qr-code", locale);
  const job = useJob<QrResult>();

  const [text, setText] = useState("");
  const [sizeValue, setSizeValue] = useStoredState<string>(
    "utilo:qr-code:size",
    "512",
  );
  const [ecc, setEcc] = useStoredState<ErrorCorrection>(
    "utilo:qr-code:ecc",
    "M",
  );
  const [marginValue, setMarginValue] = useStoredState<string>(
    "utilo:qr-code:margin",
    "4",
  );

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);

  const cleanText = text.trim();
  const size = Number(sizeValue);
  const margin = Number(marginValue);
  const processing = job.isProcessing;
  const disabled = processing || cleanText.length === 0 || Boolean(previewError);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || cleanText.length === 0) {
      setPreviewError(null);
      return;
    }

    let cancelled = false;
    void QRCode.toCanvas(canvas, cleanText, {
      width: 220,
      margin,
      errorCorrectionLevel: ecc,
      color: QR_COLORS,
    })
      .then(() => {
        if (!cancelled) setPreviewError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewError(
            tPick(
              "Teks terlalu panjang untuk tingkat koreksi galat ini. Kurangi teks atau pilih L atau M.",
              "Text is too long for this error correction level. Shorten the text or choose L or M.",
            ),
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cleanText, ecc, margin]);

  useEffect(() => {
    if (!job.result) {
      setResultPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(job.result.pngBlob);
    setResultPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [job.result]);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function handleGenerate() {
    if (disabled) return;
    const content = cleanText;

    void job.run(async (_signal, report) => {
      report({
        value: 25,
        label: t("Membuat pola QR...", "Building QR pattern..."),
      });

      const canvas = document.createElement("canvas");
      try {
        await QRCode.toCanvas(canvas, content, {
          width: size,
          margin,
          errorCorrectionLevel: ecc,
          color: QR_COLORS,
        });
      } catch {
        throw new AppError(
          "UTI-016",
          t(
            "Teks terlalu panjang untuk tingkat koreksi galat ini. Kurangi teks atau pilih tingkat yang lebih rendah.",
            "Text is too long for this error correction level. Shorten the text or choose a lower level.",
          ),
        );
      }

      const pngBlob = await canvasToBlob(canvas, "image/png");
      canvas.width = 1;
      canvas.height = 1;

      report({ value: 70, label: t("Menyiapkan SVG...", "Preparing SVG...") });
      const svgText = await QRCode.toString(content, {
        type: "svg",
        width: size,
        margin,
        errorCorrectionLevel: ecc,
        color: QR_COLORS,
      });
      const svgBlob = new Blob([svgText], {
        type: "image/svg+xml;charset=utf-8",
      });

      const stem = makeQrStem(content);
      report({ value: 100, label: t("Selesai", "Done") });

      return {
        text: content,
        size,
        ecc,
        margin,
        pngBlob,
        svgBlob,
        pngName: sanitizeFileName(`${stem}-${size}px.png`),
        svgName: sanitizeFileName(`${stem}.svg`),
      } satisfies QrResult;
    });
  }

  const summaryItems = [
    {
      label: t("Isi", "Content"),
      value: cleanText
        ? t(`${cleanText.length} karakter`, `${cleanText.length} characters`)
        : t("Belum diisi", "Empty"),
    },
    { label: t("Ukuran PNG", "PNG size"), value: `${size} x ${size} px` },
    { label: t("Koreksi galat", "Error correction"), value: ecc },
    { label: t("Margin", "Margin"), value: t(`${margin} modul`, `${margin} modules`) },
  ];

  const result = job.result;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Field
                id="qr-text"
                label={t("Tautan atau teks", "Link or text")}
                hint={t(
                  "Bisa berupa alamat situs, nomor telepon (tel:08...), email, atau teks biasa.",
                  "Can be a website address, phone number (tel:08...), email, or plain text.",
                )}
                error={previewError ?? undefined}
              >
                <textarea
                  id="qr-text"
                  rows={4}
                  maxLength={500}
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value);
                    invalidate();
                  }}
                  placeholder="https://utilo.vercel.app"
                  disabled={processing}
                  aria-invalid={Boolean(previewError)}
                  className={`${controlClass} min-h-28 resize-y py-2.5`}
                />
              </Field>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-xs text-paper-600">
                  {t(
                    "Isi tidak dienkripsi. Siapa pun yang memindai bisa membacanya.",
                    "Content is not encrypted. Anyone who scans it can read it.",
                  )}
                </p>
                <span className="num shrink-0 text-[11px] text-paper-500">
                  {text.length} / 500
                </span>
              </div>
            </div>

            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <h3 className="text-sm font-medium text-paper-900">
                {t("Pratinjau QR", "QR preview")}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-paper-600">
                {t(
                  "Pratinjau diperbarui otomatis sesuai teks, margin, dan tingkat koreksi galat.",
                  "The preview updates automatically with the text, margin, and error correction level.",
                )}
              </p>

              <div className="mt-4 flex min-h-[240px] items-center justify-center rounded-card border border-paper-200 bg-paper-50 p-4">
                {cleanText.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <QrCode className="h-8 w-8 text-paper-400" aria-hidden="true" />
                    <p className="text-xs text-paper-600">
                      {t(
                        "Tulis tautan atau teks untuk melihat pratinjau QR.",
                        "Write a link or text to see the QR preview.",
                      )}
                    </p>
                  </div>
                ) : previewError ? (
                  <Alert tone="warning" title={t("Teks terlalu panjang", "Text too long")}>
                    {previewError}
                  </Alert>
                ) : (
                  <canvas
                    ref={previewCanvasRef}
                    aria-label={t("Pratinjau QR code", "QR code preview")}
                    className="h-[220px] w-[220px] rounded-[4px] border border-paper-200 bg-white"
                  />
                )}
              </div>
            </div>

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {tool.detail}{" "}
                  {t(
                    "Isi QR dibuat langsung dan tidak disimpan setelah halaman ditutup.",
                    "QR content is generated locally and is not stored after the page is closed.",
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
              <Fieldset legend={t("Ukuran unduhan PNG", "PNG download size")}>
                <RadioChips
                  name="qr-size"
                  label={t("Ukuran unduhan PNG", "PNG download size")}
                  value={sizeValue}
                  options={SIZE_OPTIONS}
                  onChange={(value) => {
                    setSizeValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Koreksi galat", "Error correction")}
                hint={t(
                  "Tingkat lebih tinggi tahan noda atau lipatan, tetapi polanya lebih rapat.",
                  "Higher levels survive smudges or folds, but the pattern becomes denser.",
                )}
              >
                <RadioChips
                  name="qr-ecc"
                  label={t("Koreksi galat", "Error correction")}
                  value={ecc}
                  options={ECC_OPTIONS}
                  onChange={(value) => {
                    setEcc(value as ErrorCorrection);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Margin tepi", "Edge margin")}>
                  <RadioChips
                    name="qr-margin"
                    label={t("Margin tepi", "Edge margin")}
                    value={marginValue}
                    options={MARGIN_OPTIONS}
                    onChange={(value) => {
                      setMarginValue(value);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Button
                fullWidth
                size="lg"
                onClick={handleGenerate}
                disabled={disabled}
              >
                {t("Buat QR code", "Generate QR code")}
              </Button>

              {cleanText.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Tulis tautan atau teks untuk mulai.",
                    "Write a link or text to start.",
                  )}
                </WorkbenchNote>
              ) : previewError ? (
                <WorkbenchNote>
                  {t(
                    "Sesuaikan panjang teks atau koreksi galat terlebih dahulu.",
                    "Adjust the text length or error correction first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Hasil tersedia dalam PNG (${size} px) dan SVG untuk cetak.`,
                    `Output is available as PNG (${size} px) and SVG for print.`,
                  )}
                </WorkbenchNote>
              )}

              {job.error ? (
                <div className="mt-4">
                  <ErrorAlerts errors={[job.error]} onDismiss={job.reset} />
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            <section
              aria-labelledby="hasil-qr"
              className="rounded-panel border border-paper-200 bg-surface p-5 shadow-card md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="hasil-qr"
                    tabIndex={-1}
                    className="text-lg font-medium text-paper-900 focus:outline-none"
                  >
                    {t("QR code siap dipakai", "QR code ready")}
                  </h2>
                  <p className="mt-1 break-all text-sm text-paper-600">
                    {result.text}
                  </p>
                </div>
                <Badge tone="success">{t("Siap diunduh", "Ready to download")}</Badge>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-[160px_1fr] sm:items-center">
                {resultPreviewUrl ? (
                  <img
                    src={resultPreviewUrl}
                    alt={t("QR code hasil", "Generated QR code")}
                    width={result.size}
                    height={result.size}
                    className="h-40 w-40 rounded-card border border-paper-200 bg-white object-contain"
                  />
                ) : null}

                <div className="space-y-2 text-xs text-paper-600">
                  <p className="num">
                    PNG: {result.size} x {result.size} px /{" "}
                    {formatBytes(result.pngBlob.size)}
                  </p>
                  <p className="num">
                    SVG: {t("vektor", "vector")} / {formatBytes(result.svgBlob.size)}
                  </p>
                  <ul className="space-y-1">
                    <li
                      className="truncate font-medium text-paper-900"
                      title={providerName(result.pngName)}
                    >
                      {providerName(result.pngName)}
                    </li>
                    <li
                      className="truncate font-medium text-paper-900"
                      title={providerName(result.svgName)}
                    >
                      {providerName(result.svgName)}
                    </li>
                  </ul>
                  <p>
                    {t(
                      `Koreksi galat ${result.ecc}, margin ${result.margin} modul.`,
                      `Error correction ${result.ecc}, margin ${result.margin} modules.`,
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      onClick={() => downloadBlob(result.pngBlob, result.pngName)}
                      icon={<Download className="h-4 w-4" aria-hidden="true" />}
                    >
                      {t("Unduh PNG", "Download PNG")}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => downloadBlob(result.svgBlob, result.svgName)}
                      icon={<Download className="h-4 w-4" aria-hidden="true" />}
                    >
                      {t("Unduh SVG", "Download SVG")}
                    </Button>
                    <Button variant="ghost" onClick={job.reset}>
                      {t("Buat lagi", "Create again")}
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          ) : null
        }
      />

      {cleanText.length > 0 && !processing && !job.result && !previewError ? (
        <StickyActionBar
          countLabel={`PNG ${size} px + SVG`}
          buttonLabel={t("Buat QR code", "Generate QR code")}
          onClick={handleGenerate}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
