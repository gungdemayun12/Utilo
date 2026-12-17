import { Droplets, ShieldCheck } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import { ResultCard } from "../../components/tools/ResultCard";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  addPdfWatermark,
  type WatermarkSize,
} from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const PREVIEW_FRACTION: Record<WatermarkSize, number> = {
  small: 0.045,
  medium: 0.07,
  large: 0.1,
};

export function WatermarkPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("watermark-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const sizeOptions = [
    { value: "small", label: t("Kecil", "Small") },
    { value: "medium", label: t("Sedang", "Medium") },
    { value: "large", label: t("Besar", "Large") },
  ];

  const angleOptions = [
    { value: "0", label: t("Datar", "Flat") },
    { value: "45", label: "Diagonal" },
    { value: "-45", label: t("Diagonal balik", "Reverse diagonal") },
  ];

  const [text, setText] = useState("");
  const [size, setSize] = useStoredState<WatermarkSize>(
    "utilo:watermark-pdf:size",
    "medium",
  );
  const [angle, setAngle] = useStoredState<string>(
    "utilo:watermark-pdf:angle",
    "45",
  );
  const [opacity, setOpacity] = useStoredState<number>(
    "utilo:watermark-pdf:opacity",
    0.16,
  );

  const file = picker.files[0];
  const preview = usePdfThumbs(file, 1);
  const processing = job.isProcessing;
  const cleanText = text.trim();
  const safeOpacity = Number.isFinite(opacity)
    ? Math.min(0.8, Math.max(0.05, opacity))
    : 0.16;
  const safeAngle: 0 | 45 | -45 =
    angle === "0" ? 0 : angle === "-45" ? -45 : 45;
  const textTooLong = cleanText.length > 60;
  const disabled =
    processing || !file || cleanText.length === 0 || textTooLong;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleProcess() {
    if (!file || disabled) return;

    void job.run(async (signal, report) => {
      const result = await addPdfWatermark(
        file.file,
        {
          text: cleanText,
          opacity: safeOpacity,
          angle: safeAngle,
          size,
        },
        report,
        signal,
      );

      return {
        name: sanitizeFileName(`${baseName(file.name)}-watermark.pdf`),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `Watermark "${cleanText}" ditambahkan ke ${formatCount(
            result.pages,
          )} halaman.`,
          `Watermark "${cleanText}" added to ${formatCount(
            result.pages,
          )} pages.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        { label: t("Teks", "Text"), value: cleanText || t("Belum diisi", "Empty") },
        { label: t("Transparansi", "Opacity"), value: `${Math.round(opacity * 100)}%` },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Teks", "Text"), value: cleanText || t("Belum diisi", "Empty") },
        { label: t("Transparansi", "Opacity"), value: `${Math.round(opacity * 100)}%` },
      ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={PDF_ACCEPT}
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={Boolean(file)}
                title={
                  file
                    ? t("Ganti PDF", "Replace PDF")
                    : t("Tarik PDF ke sini", "Drop a PDF here")
                }
                hint={
                  file
                    ? t(
                        "Pilih file lain untuk mengganti PDF yang sedang dipakai.",
                        "Choose another file to replace the current PDF.",
                      )
                    : t(
                        "Atau pilih dari perangkat. Satu PDF per proses.",
                        "Or pick from your device. One PDF per job.",
                      )
                }
                buttonLabel={
                  file ? t("Ganti file", "Replace file") : t("Pilih PDF", "Select PDF")
                }
              />

              {limits.mobile ? (
                <p className="num mt-3 text-[11px] text-paper-600">
                  {t(
                    `Batas file: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB dan ${limits.pdfMaxPages} halaman.`,
                    `File limit: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB and ${limits.pdfMaxPages} pages.`,
                  )}
                </p>
              ) : null}

              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>

              {file ? (
                <div className="mt-5">
                  <FileList
                    files={picker.files}
                    label={t("File terpilih", "Selected file")}
                    onRemove={handleRemove}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Droplets className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Watermark berupa teks dan diterapkan ke semua halaman.",
                    "Watermarks are added as text and applied to all pages.",
                  )}
                </p>
              )}
            </div>

            {file && preview.thumbs[0] ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h3 className="text-sm font-medium text-paper-900">
                  {t("Pratinjau watermark", "Watermark preview")}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Perkiraan tampilan pada halaman pertama.",
                    "Approximate placement on the first page.",
                  )}
                </p>
                <div className="mx-auto mt-4 w-full max-w-[320px]">
                  <div
                    className="relative overflow-hidden rounded-[6px] border border-paper-200 bg-white"
                    style={{ containerType: "inline-size" }}
                  >
                    <img
                      src={preview.thumbs[0].dataUrl}
                      alt={t("Halaman pertama", "First page")}
                      width={preview.thumbs[0].width}
                      height={preview.thumbs[0].height}
                      className="block h-auto w-full"
                    />
                    {cleanText ? (
                      <span
                        className="pointer-events-none absolute left-1/2 top-1/2 max-w-[85%] whitespace-nowrap font-bold leading-none text-[#165e40]"
                        style={{
                          fontSize: `${(
                            Math.min(
                              1,
                              preview.thumbs[0].height / preview.thumbs[0].width,
                            ) *
                            PREVIEW_FRACTION[size] *
                            100
                          ).toFixed(2)}cqi`,
                          opacity: Math.min(1, opacity + 0.15),
                          transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                        }}
                      >
                        {cleanText}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Watermark ditambahkan sebagai lapisan teks. Watermark lama di dalam dokumen tidak dihapus.",
                    "Watermarks are added as a text layer. Existing watermarks inside the document are not removed.",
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
                id="watermark-text"
                label={t("Teks watermark", "Watermark text")}
                hint={t(
                  "Contoh DRAFT, RAHASIA, atau nama organisasi.",
                  "Example: DRAFT, CONFIDENTIAL, or organization name.",
                )}
              >
                <TextInput
                  id="watermark-text"
                  value={text}
                  maxLength={60}
                  onChange={(event) => {
                    setText(event.target.value);
                    invalidate();
                  }}
                  placeholder="DRAFT"
                  disabled={processing}
                />
              </Field>
              <p className="num mt-2 text-right text-[11px] text-paper-500">
                {text.length} / 60
              </p>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Ukuran", "Size")}>
                <RadioChips
                  name="watermark-size"
                  label={t("Ukuran", "Size")}
                  value={size}
                  options={sizeOptions}
                  onChange={(value) => {
                    setSize(value as WatermarkSize);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Arah", "Angle")}>
                <RadioChips
                  name="watermark-angle"
                  label={t("Arah", "Angle")}
                  value={angle}
                  options={angleOptions}
                  onChange={(value) => {
                    setAngle(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Field
                id="watermark-opacity"
                label={t(
                  `Transparansi, ${Math.round(opacity * 100)}%`,
                  `Opacity, ${Math.round(opacity * 100)}%`,
                )}
                hint={t(
                  "Angka lebih tinggi membuat watermark lebih terlihat.",
                  "Higher values make the watermark more visible.",
                )}
              >
                <input
                  id="watermark-opacity"
                  type="range"
                  min={0.06}
                  max={0.4}
                  step={0.02}
                  value={opacity}
                  onChange={(event) => {
                    setOpacity(Number(event.target.value));
                    invalidate();
                  }}
                  disabled={processing}
                  className="range-ink w-full"
                />
                <div className="num mt-1 flex justify-between text-[11px] text-paper-500">
                  <span>6%</span>
                  <span>40%</span>
                </div>
              </Field>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menambahkan watermark", "Adding watermark")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Tambah watermark", "Add watermark")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : cleanText.length === 0 ? (
                <WorkbenchNote>
                  {t("Isi teks watermark terlebih dahulu.", "Enter watermark text first.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Watermark berlaku untuk semua ${formatCount(file.pages ?? 0)} halaman.`,
                    `Watermark applies to all ${formatCount(file.pages ?? 0)} pages.`,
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
                  <Alert tone="info" title={t("Diproses dihentikan", "Processing stopped")}>
                    {t(
                      "PDF asli tetap ada dan bisa diproses ulang.",
                      "Original PDF is untouched and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          job.result ? (
            <ResultCard result={job.result} onAgain={job.reset} onClear={job.reset} />
          ) : null
        }
      />

      {file && !processing && !job.result ? (
        <StickyActionBar
          countLabel={`${formatCount(file.pages ?? 0)} ${t("halaman", "pages")} / ${
            cleanText || t("tanpa teks", "no text")
          }`}
          buttonLabel={t("Tambah watermark", "Add watermark")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
