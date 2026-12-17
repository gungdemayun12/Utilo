import { ImageDown, ShieldCheck } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { PageThumbnailGrid } from "../../components/files/PageThumbnailGrid";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import {
  MultiResultCard,
  ResultCard,
  type MultiResultItem,
} from "../../components/tools/ResultCard";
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
import { getTool, type ToolId } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, numberedName, sanitizeFileName } from "../../lib/format/names";
import { createZip } from "../../lib/fs/zip";
import { downloadBlob } from "../../lib/fs/download";
import { renderPdfPagesToJpeg } from "../../lib/pdf/pdfjs";
import { getDeviceLimits } from "../../lib/validation/limits";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";
import { PDF_ACCEPT } from "../../lib/validation/files";

type PageMode = "all" | "range";

type ImageResult = {
  items: MultiResultItem[];
  zip: Blob | null;
  zipName: string | null;
};

type ImageToolId = Extract<ToolId, "pdf-to-jpg" | "pdf-to-png">;

const DPI_OPTIONS = [
  { value: "72", label: "72 DPI" },
  { value: "150", label: "150 DPI" },
  { value: "300", label: "300 DPI" },
];

const PREVIEW_PAGES = 8;

export function PdfToImagePage({ toolId }: { toolId: ImageToolId }) {
  const { locale, t } = useLocale();
  const tool = getTool(toolId, locale);
  const isPng = toolId === "pdf-to-png";
  const extension = isPng ? "png" : "jpg";
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ImageResult>();

  const [mode, setMode] = useState<PageMode>("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [dpi, setDpi] = useStoredState<string>(`utilo:${toolId}:dpi`, "150");
  const [quality, setQuality] = useStoredState<number>(
    `utilo:${toolId}:quality`,
    0.85,
  );

  const file = picker.files[0];
  const thumbnails = usePdfThumbs(file, PREVIEW_PAGES);
  const processing = job.isProcessing;

  const rangeParse = useMemo(() => {
    if (!file) {
      return {
        pages: [] as number[],
        duplicates: [] as number[],
        error: null as string | null,
      };
    }

    if (!rangeInput.trim()) {
      return {
        pages: [] as number[],
        duplicates: [] as number[],
        error: t(
          "Isi rentang halaman, contoh 1-3, 5.",
          "Enter a page range, e.g. 1-3, 5.",
        ),
      };
    }

    try {
      const parsed = parsePageRanges(rangeInput, file.pages ?? 0);
      return { ...parsed, error: null };
    } catch (error) {
      return {
        pages: [] as number[],
        duplicates: [] as number[],
        error:
          error instanceof PageRangeError
            ? error.message
            : t(
                "Rentang tidak valid. Gunakan contoh 1-3, 5.",
                "Invalid range. Use formats like 1-3, 5.",
              ),
      };
    }
  }, [file, rangeInput, t]);

  const allPages = useMemo(() => {
    const total = file?.pages ?? 0;
    return Array.from({ length: total }, (_, index) => index + 1);
  }, [file]);

  const pagesToUse = mode === "all" ? allPages : rangeParse.pages;
  const disabled =
    processing ||
    !file ||
    (mode === "range" && Boolean(rangeParse.error)) ||
    pagesToUse.length === 0;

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

    const pages = pagesToUse;
    const dpiNumber = Number(dpi);

    void job.run(async (signal, report) => {
      report({ value: 1, label: t("Membuka PDF...", "Opening PDF...") });

      const images = await renderPdfPagesToJpeg(
        file.file,
        {
          dpi: dpiNumber,
          quality,
          pages,
          format: isPng ? "png" : "jpeg",
        },
        (event) => report({ value: event.value * 0.86, label: event.label }),
        signal,
      );

      const items: MultiResultItem[] = images.map((image) => ({
        name: numberedName(file.name, image.pageNumber, extension),
        blob: image.blob,
        meta: `${formatCount(image.width)} x ${formatCount(image.height)} px`,
      }));

      if (items.length <= 1) {
        report({ value: 100, label: t("Menyiapkan hasil...", "Preparing output...") });
        return { items, zip: null, zipName: null };
      }

      report({ value: 88, label: t("Membuat ZIP...", "Creating ZIP...") });
      const zip = await createZip(
        items.map((item) => ({ name: item.name, blob: item.blob })),
        (event) =>
          report({ value: 88 + event.value * 0.11, label: event.label }),
      );
      report({ value: 100, label: t("Menyiapkan hasil...", "Preparing output...") });

      return {
        items,
        zip,
        zipName: sanitizeFileName(`${baseName(file.name)}-${extension}.zip`),
      };
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Diubah", "Converted"),
          value: t(
            `${formatCount(pagesToUse.length)} halaman`,
            `${formatCount(pagesToUse.length)} pages`,
          ),
        },
        { label: t("Resolusi", "Resolution"), value: `${dpi} DPI` },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Diubah", "Converted"), value: "0" },
        { label: t("Resolusi", "Resolution"), value: `${dpi} DPI` },
      ];

  const result = job.result;
  const singleItem = result?.items[0] ?? null;
  const label = isPng ? "PNG" : "JPG";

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
                  <ImageDown className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Hasil dibuat sebagai file gambar baru. PDF asli tetap utuh.",
                    "Outputs are created as new image files. Your original PDF stays intact.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                {thumbnails.error ? (
                  <ErrorAlerts
                    errors={[thumbnails.error]}
                    onDismiss={thumbnails.clearError}
                  />
                ) : thumbnails.thumbs.length > 0 ? (
                  <>
                    <PageThumbnailGrid
                      thumbs={thumbnails.thumbs}
                      label={t("Pratinjau halaman", "Page preview")}
                    />
                    {file.pages && file.pages > PREVIEW_PAGES ? (
                      <p className="num mt-3 text-[11px] leading-relaxed text-paper-600">
                        {t(
                          `Pratinjau ${PREVIEW_PAGES} halaman pertama dari ${formatCount(file.pages)} halaman.`,
                          `Previewing the first ${PREVIEW_PAGES} of ${formatCount(file.pages)} pages.`,
                        )}
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t("Menyiapkan pratinjau halaman.", "Preparing page previews.")}
                  </p>
                )}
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
                    `${label} tidak bisa mencari teks. Gunakan PDF asli jika teks masih perlu dipilih atau dicari.`,
                    `${label} images do not support text search. Keep the original PDF if you still need selectable text.`,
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
              <Fieldset legend={t("Resolusi", "Resolution")}>
                <RadioChips
                  name={`${toolId}-dpi`}
                  label={t("Resolusi", "Resolution")}
                  value={dpi}
                  options={DPI_OPTIONS}
                  onChange={(value) => {
                    setDpi(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
              <p className="mt-2 text-xs leading-relaxed text-paper-600">
                {t(
                  "72 DPI untuk pratinjau, 150 DPI untuk layar dan pesan, 300 DPI untuk cetak.",
                  "72 DPI for quick previews, 150 DPI for screens and messaging, 300 DPI for print.",
                )}
              </p>

              {isPng ? (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {t(
                    "PNG menyimpan gambar tanpa kompresi lossy, jadi file biasanya lebih besar daripada JPG.",
                    "PNG saves images without lossy compression, so files are usually larger than JPG.",
                  )}
                </p>
              ) : (
                <div className="mt-4">
                  <Field
                    id={`${toolId}-quality`}
                    label={t(
                      `Kualitas JPG, ${Math.round(quality * 100)}%`,
                      `JPG quality, ${Math.round(quality * 100)}%`,
                    )}
                    hint={t(
                      "Angka lebih rendah menghasilkan file lebih kecil.",
                      "Lower values produce smaller files.",
                    )}
                  >
                    <input
                      id={`${toolId}-quality`}
                      type="range"
                      min={0.7}
                      max={0.95}
                      step={0.05}
                      value={quality}
                      onChange={(event) => {
                        setQuality(Number(event.target.value));
                        invalidate();
                      }}
                      disabled={processing}
                      className="range-ink w-full"
                    />
                    <div className="num mt-1 flex justify-between text-[11px] text-paper-500">
                      <span>{locale === "en" ? "0.70" : "0,70"}</span>
                      <span>{locale === "en" ? "0.95" : "0,95"}</span>
                    </div>
                  </Field>
                </div>
              )}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Halaman", "Pages")}>
                <RadioChips
                  name={`${toolId}-page-mode`}
                  label={t("Halaman", "Pages")}
                  value={mode}
                  options={[
                    { value: "all", label: t("Semua halaman", "All pages") },
                    { value: "range", label: t("Rentang", "Range") },
                  ]}
                  onChange={(value) => {
                    setMode(value as PageMode);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {mode === "range" ? (
                <div className="mt-4">
                  <Field
                    id={`${toolId}-range`}
                    label={t("Rentang halaman", "Page range")}
                    hint={t("Contoh 1-3, 5, 7-9.", "Example 1-3, 5, 7-9.")}
                    error={rangeParse.error ?? undefined}
                  >
                    <TextInput
                      id={`${toolId}-range`}
                      value={rangeInput}
                      onChange={(event) => {
                        setRangeInput(event.target.value);
                        invalidate();
                      }}
                      placeholder="1-3, 5"
                      disabled={processing}
                      aria-invalid={Boolean(rangeParse.error)}
                    />
                  </Field>
                  {rangeParse.pages.length > 0 ? (
                    <p className="num mt-2 text-[11px] leading-relaxed text-paper-600">
                      {t("Diubah", "Converted")}: {formatRangePreview(rangeParse.pages)}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {file
                    ? t(
                        `${formatCount(file.pages ?? 0)} halaman akan diubah menjadi ${label}.`,
                        `${formatCount(file.pages ?? 0)} pages will be converted to ${label}.`,
                      )
                    : t(
                        "Pilih PDF untuk melihat jumlah halaman.",
                        "Select a PDF to see page count.",
                      )}
                </p>
              )}
            </AsideBlock>

            {dpi === "300" && pagesToUse.length > 50 ? (
              <AsideBlock>
                <Alert
                  tone="warning"
                  title={t("300 DPI butuh memori besar", "300 DPI uses significant memory")}
                >
                  {t(
                    `${formatCount(pagesToUse.length)} halaman pada 300 DPI bisa membuat perangkat kehabisan memori. Proses dalam rentang yang lebih kecil jika proses berhenti.`,
                    `${formatCount(pagesToUse.length)} pages at 300 DPI can exhaust device memory. Process in smaller ranges if it stops.`,
                  )}
                </Alert>
              </AsideBlock>
            ) : null}

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t(`Mengubah ke ${label}`, `Converting to ${label}`)}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t(`Ubah ke ${label}`, `Convert to ${label}`)}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : mode === "range" && rangeParse.error ? (
                <WorkbenchNote>
                  {t("Perbaiki rentang halaman terlebih dahulu.", "Fix the page range first.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {pagesToUse.length > 1
                    ? t(
                        "Lebih dari satu halaman menghasilkan ZIP.",
                        "Multiple pages produce a ZIP archive.",
                      )
                    : t(
                        `Satu halaman menghasilkan satu file ${label}.`,
                        `A single page produces one ${label} file.`,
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
          result ? (
            result.items.length <= 1 && singleItem ? (
              <ResultCard
                result={{
                  name: singleItem.name,
                  blob: singleItem.blob,
                  afterBytes: singleItem.blob.size,
                  note: singleItem.meta,
                }}
                onAgain={job.reset}
                onClear={job.reset}
              />
            ) : (
              <MultiResultCard
                items={result.items}
                description={t(
                  `${formatCount(result.items.length)} halaman diubah menjadi ${label}.`,
                  `${formatCount(result.items.length)} pages converted to ${label}.`,
                )}
                onDownload={(item) => downloadBlob(item.blob, item.name)}
                onDownloadAll={
                  result.zip && result.zipName
                    ? () => downloadBlob(result.zip as Blob, result.zipName as string)
                    : undefined
                }
                onAgain={job.reset}
                onClear={job.reset}
              />
            )
          ) : null
        }
      />

      {file && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t(
            `${formatCount(pagesToUse.length)} halaman / ${dpi} DPI`,
            `${formatCount(pagesToUse.length)} pages / ${dpi} DPI`,
          )}
          buttonLabel={t(`Ubah ke ${label}`, `Convert to ${label}`)}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}

export function PdfToJpgPage() {
  return <PdfToImagePage toolId="pdf-to-jpg" />;
}

export function PdfToPngPage() {
  return <PdfToImagePage toolId="pdf-to-png" />;
}
