import { Scissors, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { PageThumbnailGrid } from "../../components/files/PageThumbnailGrid";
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
import { ProgressBar } from "../../components/ui/ProgressBar";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, numberedName, rangeName, sanitizeFileName } from "../../lib/format/names";
import { createZip } from "../../lib/fs/zip";
import {
  extractPdfPages,
  splitIntoSinglePages,
} from "../../lib/pdf/write";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";
import { PDF_ACCEPT } from "../../lib/validation/files";

type SplitMode = "range" | "select" | "each";

const MAX_THUMBS = 60;

export function SplitPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("split-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [mode, setMode] = useState<SplitMode>("range");
  const [rangeInput, setRangeInput] = useState("1-3");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const modeOptions = [
    { value: "range", label: t("Rentang", "Range") },
    { value: "select", label: t("Pilih halaman", "Pick pages") },
    { value: "each", label: t("Setiap halaman", "Every page") },
  ];

  const modeLabel: Record<SplitMode, string> = {
    range: t("Rentang halaman", "Page range"),
    select: t("Pilih halaman", "Pick pages"),
    each: t("Setiap halaman", "Every page"),
  };

  const file = picker.files[0];
  const thumbnailState = usePdfThumbs(file, MAX_THUMBS);
  const processing = job.isProcessing;

  const resetJob = job.reset;

  useEffect(() => {
    if (!file) return;
    const total = file.pages ?? 1;
    setRangeInput(total === 1 ? "1" : `1-${Math.min(3, total)}`);
    setSelected(new Set());
    resetJob();
  }, [file, resetJob]);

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

  const selectedPages = useMemo(
    () => Array.from(selected).sort((a, b) => a - b),
    [selected],
  );

  const allPages = useMemo(() => {
    const total = file?.pages ?? 0;
    return Array.from({ length: total }, (_, index) => index + 1);
  }, [file]);

  const pagesToUse =
    mode === "range" ? rangeParse.pages : mode === "select" ? selectedPages : allPages;

  const count = mode === "each" ? file?.pages ?? 0 : pagesToUse.length;
  const disabled =
    processing ||
    !file ||
    (mode === "range" && Boolean(rangeParse.error)) ||
    (mode !== "each" && count === 0);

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

  function togglePage(pageNumber: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(pageNumber)) next.delete(pageNumber);
      else next.add(pageNumber);
      return next;
    });
    invalidate();
  }

  function handleProcess() {
    if (!file || disabled) return;

    const pages = pagesToUse;
    const duplicateNote =
      mode === "range" && rangeParse.duplicates.length > 0
        ? t(
            ` Halaman duplikat diabaikan: ${rangeParse.duplicates.join(", ")}.`,
            ` Duplicate pages ignored: ${rangeParse.duplicates.join(", ")}.`,
          )
        : "";

    void job.run(async (signal, report) => {
      if (mode === "each") {
        report({
          value: 2,
          label: t("Memisah setiap halaman...", "Splitting each page..."),
        });
        const singles = await splitIntoSinglePages(
          file.file,
          (event) =>
            report({ value: event.value * 0.72, label: event.label }),
          signal,
        );

        report({ value: 75, label: t("Membuat ZIP...", "Creating ZIP...") });
        const zip = await createZip(
          singles.map((single) => ({
            name: numberedName(file.name, single.pageNumber, "pdf"),
            blob: single.blob,
          })),
          (event) =>
            report({ value: 75 + event.value * 0.24, label: event.label }),
        );
        report({
          value: 100,
          label: t("Menyiapkan hasil...", "Preparing output..."),
        });

        return {
          name: sanitizeFileName(
            `${baseName(file.name)}-${t("halaman", "pages")}.zip`,
          ),
          blob: zip,
          afterBytes: zip.size,
          note: t(
            `${formatCount(singles.length)} PDF, satu untuk setiap halaman, di dalam ZIP.`,
            `${formatCount(singles.length)} PDFs, one per page, packed into a ZIP.`,
          ),
        } satisfies ResultFile;
      }

      const blob = await extractPdfPages(file.file, pages, report, signal);

      return {
        name: rangeName(file.name, pages, "pdf"),
        blob,
        afterBytes: blob.size,
        note: t(
          `${formatCount(pages.length)} halaman dari ${formatCount(
            file.pages ?? pages.length,
          )}.${duplicateNote}`,
          `${formatCount(pages.length)} pages out of ${formatCount(
            file.pages ?? pages.length,
          )}.${duplicateNote}`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        { label: "Mode", value: modeLabel[mode] },
        { label: t("Diambil", "Extracted"), value: formatCount(count) },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: "Mode", value: modeLabel[mode] },
        { label: t("Diambil", "Extracted"), value: "0" },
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
                  <Scissors className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "PDF asli tidak diubah. Halaman yang tidak dipilih tidak ikut ke hasil.",
                    "Original PDF is unchanged. Unselected pages are left out of the output.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                {thumbnailState.error ? (
                  <ErrorAlerts
                    errors={[thumbnailState.error]}
                    onDismiss={thumbnailState.clearError}
                  />
                ) : thumbnailState.thumbs.length === 0 ? (
                  <ProgressBar
                    value={thumbnailState.progress}
                    label={t("Menyiapkan pratinjau", "Preparing previews")}
                    detail={t(
                      `Halaman ${formatCount(file.pages ?? 0)}`,
                      `${formatCount(file.pages ?? 0)} pages`,
                    )}
                  />
                ) : (
                  <>
                    <PageThumbnailGrid
                      thumbs={thumbnailState.thumbs}
                      label={
                        mode === "select"
                          ? t(
                              "Klik halaman yang ingin dipertahankan",
                              "Click pages to keep",
                            )
                          : t("Pratinjau halaman", "Page preview")
                      }
                      selected={mode === "select" ? selected : undefined}
                      onToggle={mode === "select" ? togglePage : undefined}
                    />

                    {mode === "select" ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setSelected(
                              new Set(
                                thumbnailState.thumbs.map((thumb) => thumb.pageNumber),
                              ),
                            );
                            invalidate();
                          }}
                          disabled={processing}
                        >
                          {t("Pilih semua", "Select all")}
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setSelected(new Set());
                            invalidate();
                          }}
                          disabled={processing || selected.size === 0}
                        >
                          {t("Kosongkan", "Clear")}
                        </Button>
                      </div>
                    ) : null}

                    {file.pages && file.pages > MAX_THUMBS ? (
                      <p className="num mt-3 text-[11px] leading-relaxed text-paper-600">
                        {t(
                          `Pratinjau ${MAX_THUMBS} halaman pertama. Untuk halaman berikutnya, pakai mode Rentang halaman.`,
                          `Showing the first ${MAX_THUMBS} pages. For later pages, use Range mode.`,
                        )}
                      </p>
                    ) : null}
                  </>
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
                    "Halaman disalin ke PDF baru. File asli tetap utuh, dan halaman yang tidak dipilih tidak disimpan di mana pun.",
                    "Pages are copied to a new PDF. The original file stays intact, and unselected pages are not stored anywhere.",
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
              <Fieldset legend={t("Cara memisah", "Split method")}>
                <RadioChips
                  name="split-mode"
                  label={t("Cara memisah", "Split method")}
                  value={mode}
                  options={modeOptions}
                  onChange={(value) => {
                    setMode(value as SplitMode);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {mode === "range" ? (
                <div className="mt-4">
                  <Field
                    id="split-range"
                    label={t("Rentang halaman", "Page range")}
                    hint={t("Contoh 1-3, 5, 7-9. Spasi diabaikan.", "Example 1-3, 5, 7-9. Spaces are ignored.")}
                    error={rangeParse.error ?? undefined}
                  >
                    <TextInput
                      id="split-range"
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
                      {t("Diambil", "Selected")}: {formatRangePreview(rangeParse.pages)}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {mode === "select" ? (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {selected.size > 0
                    ? t(
                        `${formatCount(selected.size)} halaman dipilih.`,
                        `${formatCount(selected.size)} pages selected.`,
                      )
                    : t(
                        "Belum ada halaman dipilih. Klik thumbnail di kiri.",
                        "No pages selected yet. Click thumbnails on the left.",
                      )}
                </p>
              ) : null}

              {mode === "each" ? (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Setiap halaman menjadi satu PDF. Semua file dibungkus dalam ZIP.",
                    "Each page becomes its own PDF. All files are packed in a ZIP.",
                  )}
                </p>
              ) : null}
            </AsideBlock>

            {mode === "each" && (file?.pages ?? 0) > 100 ? (
              <AsideBlock>
                <Alert tone="warning" title={t("Banyak file kecil", "Many small files")}>
                  {t(
                    `PDF ini akan dipecah menjadi ${formatCount(file?.pages ?? 0)} file PDF. Proses bisa memakan waktu dan memori. Pertimbangkan mode Rentang jika hanya butuh beberapa halaman.`,
                    `This PDF will be split into ${formatCount(file?.pages ?? 0)} PDF files. This can take time and memory. Consider Range mode if you only need a few pages.`,
                  )}
                </Alert>
              </AsideBlock>
            ) : null}

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Memisah PDF", "Splitting PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Pisah PDF", "Split PDF")}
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
              ) : mode === "select" && selected.size === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu halaman pada pratinjau.",
                    "Select at least one page in the preview.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "File asli tidak diubah. Hasil bisa diunduh setelah proses selesai.",
                    "Original file is unchanged. Output can be downloaded once finished.",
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
                      "File asli tetap ada dan bisa diproses ulang.",
                      "Original file is untouched and can be processed again.",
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
            `${formatCount(count)} halaman / ${modeLabel[mode]}`,
            `${formatCount(count)} pages / ${modeLabel[mode]}`,
          )}
          buttonLabel={t("Pisah PDF", "Split PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
