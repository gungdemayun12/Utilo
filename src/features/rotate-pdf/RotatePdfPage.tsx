import { RotateCw, ShieldCheck } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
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
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { rotatePdfPages } from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";
import { PDF_ACCEPT } from "../../lib/validation/files";

type Scope = "all" | "range";

const PREVIEW_PAGES = 12;

export function RotatePdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("rotate-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [scope, setScope] = useState<Scope>("all");
  const [rangeInput, setRangeInput] = useState("1");
  const [angle, setAngle] = useStoredState<string>("utilo:rotate-pdf:angle", "90");

  const angleOptions = [
    { value: "90", label: t("90 derajat", "90 degrees") },
    { value: "180", label: t("180 derajat", "180 degrees") },
    { value: "270", label: t("270 derajat", "270 degrees") },
  ];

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

  const pagesToUse = scope === "all" ? allPages : rangeParse.pages;
  const disabled =
    processing ||
    !file ||
    (scope === "range" && Boolean(rangeParse.error)) ||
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
    const rotation = Number(angle) as 90 | 180 | 270;

    void job.run(async (signal, report) => {
      const blob = await rotatePdfPages(
        file.file,
        scope === "range" ? pages : [],
        rotation,
        report,
        signal,
      );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("diputar", "rotated")}.pdf`,
        ),
        blob,
        afterBytes: blob.size,
        note: t(
          `${formatCount(pages.length)} halaman diputar ${rotation} derajat. Teks dan gambar tidak berubah.`,
          `${formatCount(pages.length)} pages rotated ${rotation} degrees. Text and images remain unchanged.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Cakupan", "Scope"),
          value: scope === "all" ? t("Semua", "All") : t("Rentang", "Range"),
        },
        { label: t("Sudut", "Angle"), value: t(`${angle} derajat`, `${angle} degrees`) },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        {
          label: t("Cakupan", "Scope"),
          value: scope === "all" ? t("Semua", "All") : t("Rentang", "Range"),
        },
        { label: t("Sudut", "Angle"), value: t(`${angle} derajat`, `${angle} degrees`) },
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
                  <RotateCw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Rotasi hanya mengubah arah tampilan. Isi halaman tetap sama.",
                    "Rotation only changes display orientation. Page contents remain identical.",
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
                      label={t(
                        "Pratinjau halaman sebelum diputar",
                        "Page preview before rotating",
                      )}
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
                    "Hasil disimpan sebagai PDF baru. File asli tidak diubah, dan kualitas gambar tetap seperti semula.",
                    "Saved as a new PDF. The original file is unchanged, and image quality stays intact.",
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
              <Fieldset legend={t("Sudut putar", "Rotation angle")}>
                <RadioChips
                  name="rotate-angle"
                  label={t("Sudut putar", "Rotation angle")}
                  value={angle}
                  options={angleOptions}
                  onChange={(value) => {
                    setAngle(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
              <p className="mt-2 text-xs leading-relaxed text-paper-600">
                {t(
                  "Putar 90 derajat untuk halaman landscape, atau 180 derajat untuk halaman yang terbalik.",
                  "Rotate 90 degrees for sideways pages, or 180 degrees for upside-down pages.",
                )}
              </p>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Halaman yang diputar", "Pages to rotate")}>
                <RadioChips
                  name="rotate-scope"
                  label={t("Halaman yang diputar", "Pages to rotate")}
                  value={scope}
                  options={[
                    { value: "all", label: t("Semua halaman", "All pages") },
                    { value: "range", label: t("Rentang", "Range") },
                  ]}
                  onChange={(value) => {
                    setScope(value as Scope);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {scope === "range" ? (
                <div className="mt-4">
                  <Field
                    id="rotate-range"
                    label={t("Rentang halaman", "Page range")}
                    hint={t("Contoh 1-3, 5, 7-9.", "Example 1-3, 5, 7-9.")}
                    error={rangeParse.error ?? undefined}
                  >
                    <TextInput
                      id="rotate-range"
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
                      {t("Diputar", "Rotating")}: {formatRangePreview(rangeParse.pages)}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {file
                    ? t(
                        `Semua ${formatCount(file.pages ?? 0)} halaman akan diputar.`,
                        `All ${formatCount(file.pages ?? 0)} pages will be rotated.`,
                      )
                    : t(
                        "Pilih PDF untuk melihat jumlah halaman.",
                        "Select a PDF to see page count.",
                      )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Memutar PDF", "Rotating PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Putar PDF", "Rotate PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : scope === "range" && rangeParse.error ? (
                <WorkbenchNote>
                  {t("Perbaiki rentang halaman terlebih dahulu.", "Fix the page range first.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Hasil berisi halaman yang sama, dengan arah yang sudah diperbaiki.",
                    "Output keeps the same pages with corrected orientation.",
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
            `${formatCount(pagesToUse.length)} halaman / ${angle} derajat`,
            `${formatCount(pagesToUse.length)} pages / ${angle} degrees`,
          )}
          buttonLabel={t("Putar PDF", "Rotate PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
