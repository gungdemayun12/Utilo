import { Contrast, ShieldCheck } from "lucide-react";
import { useCallback, useMemo } from "react";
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
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  convertPdfToGrayscale,
  type GrayscaleTone,
} from "../../lib/pdf/grayscale";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const DPI_OPTIONS = [
  { value: "150", label: "150 DPI" },
  { value: "200", label: "200 DPI" },
  { value: "300", label: "300 DPI" },
];

export function GrayscalePdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("grayscale-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [toneValue, setToneValue] = useStoredState<string>(
    "utilo:grayscale-pdf:tone",
    "grayscale",
  );
  const [dpiValue, setDpiValue] = useStoredState<string>(
    "utilo:grayscale-pdf:dpi",
    "200",
  );

  const tone: GrayscaleTone = toneValue === "high-contrast" ? "high-contrast" : "grayscale";
  const dpi = Number(dpiValue) || 200;

  const file = picker.files[0];
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;
  const disabled = processing || !file;

  const toneOptions = [
    { value: "grayscale", label: t("Abu-abu", "Grayscale") },
    { value: "high-contrast", label: t("Hitam putih", "High contrast") },
  ];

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
      const result = await convertPdfToGrayscale(
        file.file,
        { tone, dpi, quality: 0.86 },
        report,
        signal,
      );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("hitam-putih", "grayscale")}.pdf`,
        ),
        blob: result.blob,
        beforeBytes: file.size,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman dikonversi pada ${result.dpi} DPI. Teks pada hasil berupa gambar.`,
          `${formatCount(result.pages)} pages converted at ${result.dpi} DPI. Text in the output is part of the image.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(total) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Nada", "Tone"),
          value:
            tone === "high-contrast"
              ? t("Hitam putih", "High contrast")
              : t("Abu-abu", "Grayscale"),
        },
        { label: t("Resolusi", "Resolution"), value: `${dpi} DPI` },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Nada", "Tone"), value: "-" },
        { label: t("Resolusi", "Resolution"), value: "-" },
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
                  <Contrast className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Cocok untuk dokumen cetak, fotokopi, dan pengumpulan berkas yang meminta salinan hitam putih.",
                    "Useful for print documents, photocopies, and submissions that ask for black-and-white copies.",
                  )}
                </p>
              )}
            </div>

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Halaman dirender ulang menjadi gambar hitam putih. Karena itu lapisan teks ikut hilang dan ukuran file mengikuti resolusi yang dipilih.",
                    "Pages are re-rendered as black-and-white images, so the text layer is lost and the file size follows the chosen resolution.",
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
              <Fieldset
                legend={t("Nada keluaran", "Output tone")}
                hint={t(
                  "Abu-abu mempertahankan gradasi, hitam putih memakai ambang keras.",
                  "Grayscale keeps the shading, high contrast uses a hard threshold.",
                )}
              >
                <RadioChips
                  name="grayscale-tone"
                  label={t("Nada keluaran", "Output tone")}
                  value={tone}
                  options={toneOptions}
                  onChange={(value) => {
                    setToneValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Resolusi", "Resolution")}>
                  <RadioChips
                    name="grayscale-dpi"
                    label={t("Resolusi", "Resolution")}
                    value={String(dpi)}
                    options={DPI_OPTIONS}
                    onChange={(value) => {
                      setDpiValue(value);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menghitung halaman", "Processing pages")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Ubah ke hitam putih", "Convert to grayscale")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "PDF asli tidak diubah. Hasil memakai nama yang sama dengan akhiran -utilo.",
                    "The original PDF is not changed. The result reuses the name with a -utilo suffix.",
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
          countLabel={t(
            `${formatCount(total)} halaman / ${dpi} DPI`,
            `${formatCount(total)} pages / ${dpi} DPI`,
          )}
          buttonLabel={t("Ubah ke hitam putih", "Convert to grayscale")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
