import { ShieldCheck, Trash2 } from "lucide-react";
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
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { deletePdfPages } from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";
import { PDF_ACCEPT } from "../../lib/validation/files";

type RemoveMode = "select" | "range";

const MAX_THUMBS = 60;

export function DeletePagesPage() {
  const { locale, t } = useLocale();
  const tool = getTool("delete-pages", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [mode, setMode] = useState<RemoveMode>("select");
  const [rangeInput, setRangeInput] = useState("1");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const file = picker.files[0];
  const thumbnailState = usePdfThumbs(file, MAX_THUMBS);
  const processing = job.isProcessing;
  const resetJob = job.reset;

  useEffect(() => {
    if (!file) return;
    setSelected(new Set());
    setRangeInput(file.pages === 1 ? "1" : `1-${Math.min(2, file.pages ?? 1)}`);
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

  const pagesToRemove = mode === "select" ? selectedPages : rangeParse.pages;
  const total = file?.pages ?? 0;
  const remaining = Math.max(0, total - pagesToRemove.length);
  const allSelected = total > 0 && selected.size === total;
  const disabled =
    processing ||
    !file ||
    (mode === "range" && Boolean(rangeParse.error)) ||
    pagesToRemove.length === 0 ||
    remaining === 0;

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
    const pages = pagesToRemove;

    void job.run(async (signal, report) => {
      const result = await deletePdfPages(file.file, pages, report, signal);

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("tanpa-halaman", "trimmed")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.kept)} halaman tersisa dari ${formatCount(
            total,
          )}. Halaman lain tidak berubah.`,
          `${formatCount(result.kept)} pages kept out of ${formatCount(
            total,
          )}. Remaining pages are unchanged.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(total) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        { label: t("Dihapus", "Removed"), value: formatCount(pagesToRemove.length) },
        { label: t("Tersisa", "Remaining"), value: formatCount(remaining) },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Dihapus", "Removed"), value: "0" },
        { label: t("Tersisa", "Remaining"), value: "-" },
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
                  <Trash2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Halaman yang dihapus tidak ikut ke hasil. PDF asli tetap utuh.",
                    "Deleted pages are excluded from the output. The original PDF stays intact.",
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
                      `Halaman ${formatCount(total)}`,
                      `${formatCount(total)} pages`,
                    )}
                  />
                ) : (
                  <>
                    <PageThumbnailGrid
                      thumbs={thumbnailState.thumbs}
                      label={t(
                        "Klik halaman yang ingin dihapus",
                        "Click pages to delete",
                      )}
                      selected={mode === "select" ? selected : undefined}
                      onToggle={mode === "select" ? togglePage : undefined}
                    />

                    {mode === "select" ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            setSelected(new Set());
                            invalidate();
                          }}
                          disabled={processing || selected.size === 0}
                        >
                          {t("Kosongkan pilihan", "Clear selection")}
                        </Button>
                      </div>
                    ) : null}

                    {total > MAX_THUMBS ? (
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
                    "Halaman yang tersisa disalin apa adanya, tanpa dirasterisasi. Urutan halaman tetap sama.",
                    "Remaining pages are copied as-is without rasterizing. Page order stays the same.",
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
              <Fieldset legend={t("Cara memilih", "Selection mode")}>
                <RadioChips
                  name="delete-mode"
                  label={t("Cara memilih", "Selection mode")}
                  value={mode}
                  options={[
                    { value: "select", label: t("Klik halaman", "Click pages") },
                    { value: "range", label: t("Rentang", "Range") },
                  ]}
                  onChange={(value) => {
                    setMode(value as RemoveMode);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {mode === "range" ? (
                <div className="mt-4">
                  <Field
                    id="delete-range"
                    label={t("Halaman yang dihapus", "Pages to delete")}
                    hint={t("Contoh 1-3, 5, 7-9.", "Example 1-3, 5, 7-9.")}
                    error={rangeParse.error ?? undefined}
                  >
                    <TextInput
                      id="delete-range"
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
                      {t("Dihapus", "Deleting")}: {formatRangePreview(rangeParse.pages)}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {selected.size > 0
                    ? t(
                        `${formatCount(selected.size)} halaman dipilih untuk dihapus.`,
                        `${formatCount(selected.size)} pages selected for deletion.`,
                      )
                    : t(
                        "Klik thumbnail di kiri untuk memilih halaman.",
                        "Click thumbnails on the left to select pages.",
                      )}
                </p>
              )}
            </AsideBlock>

            {allSelected ? (
              <AsideBlock>
                <Alert
                  tone="warning"
                  title={t("Semua halaman dipilih", "All pages selected")}
                >
                  {t(
                    "Sisakan minimal satu halaman agar PDF bisa dibuat. Lepas satu pilihan sebelum memproses.",
                    "Keep at least one page so a valid PDF can be saved. Deselect one page before running.",
                  )}
                </Alert>
              </AsideBlock>
            ) : null}

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menghapus halaman", "Deleting pages")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Hapus halaman", "Delete pages")}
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
              ) : pagesToRemove.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu halaman untuk dihapus.",
                    "Select at least one page to delete.",
                  )}
                </WorkbenchNote>
              ) : remaining === 0 ? (
                <WorkbenchNote>
                  {t("Sisakan minimal satu halaman.", "Keep at least one page.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `${formatCount(remaining)} halaman akan tersisa di PDF hasil.`,
                    `${formatCount(remaining)} pages will remain in the output PDF.`,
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
            `${formatCount(pagesToRemove.length)} dihapus / ${formatCount(remaining)} tersisa`,
            `${formatCount(pagesToRemove.length)} removed / ${formatCount(remaining)} kept`,
          )}
          buttonLabel={t("Hapus halaman", "Delete pages")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
