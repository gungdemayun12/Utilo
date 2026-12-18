import { ShieldCheck } from "lucide-react";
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
import { Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import {
  docxToPdf,
  extractDocxPages,
  type DocxPaper,
  type DocxToPdfResult,
} from "../../lib/doc/docxToPdf";
import { buildDocSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { rangeName } from "../../lib/format/names";
import type { ResultFile } from "../../lib/types";
import { DOCX_ACCEPT, type SourceFile } from "../../lib/validation/files";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";

const PAPER_OPTIONS = [
  { value: "auto", label: "Otomatis" },
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

const MAX_THUMBS = 60;

export function WordExtractPage() {
  const { locale, t } = useLocale();
  const tool = getTool("word-extract-pages", locale);
  const build = useCallback((file: File) => buildDocSource(file, "docx"), []);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const prepareJob = useJob<DocxToPdfResult>();
  const extractJob = useJob<ResultFile>();

  const [paper, setPaper] = useState<DocxPaper>("auto");
  const [pageNumbers, setPageNumbers] = useState(false);
  const [rangeInput, setRangeInput] = useState("1");

  const file = picker.files[0] ?? null;
  const prepared = prepareJob.result;
  const processing = prepareJob.isProcessing || extractJob.isProcessing;

  const preparedSource = useMemo<SourceFile | undefined>(() => {
    if (!prepared) return undefined;
    const blobFile = new File([prepared.blob], "pratinjau.docx.pdf", {
      type: "application/pdf",
    });
    return {
      id: "word-extract-preview",
      file: blobFile,
      kind: "pdf",
      name: "pratinjau.docx.pdf",
      size: blobFile.size,
      pages: prepared.pages,
    };
  }, [prepared]);

  const thumbnailState = usePdfThumbs(preparedSource, MAX_THUMBS);

  const total = prepared?.pages ?? 0;
  const rangeParse = useMemo(() => {
    if (!prepared || total <= 0) {
      return { pages: [] as number[], duplicates: [] as number[], error: null as string | null };
    }
    if (!rangeInput.trim()) {
      return {
        pages: [] as number[],
        duplicates: [] as number[],
        error: t(
          "Tulis halaman yang mau diambil, contoh 1, 3-5.",
          "Enter pages to extract, e.g. 1, 3-5.",
        ),
      };
    }
    try {
      const parsed = parsePageRanges(rangeInput, total);
      return { ...parsed, error: null };
    } catch (error) {
      return {
        pages: [] as number[],
        duplicates: [] as number[],
        error:
          error instanceof PageRangeError
            ? error.message
            : t(
                "Rentang tidak valid. Gunakan contoh 1, 3-5.",
                "Invalid range. Use formats like 1, 3-5.",
              ),
      };
    }
  }, [prepared, rangeInput, t, total]);

  const selectedPages = rangeParse.pages;
  const selectedSet = useMemo(() => new Set(selectedPages), [selectedPages]);
  const paperLabel =
    paper === "auto"
      ? t("Otomatis", "Auto")
      : paper === "f4"
        ? "F4"
        : paper === "letter"
          ? "Letter"
          : "A4";
  const preparing = prepareJob.isProcessing;
  const canPrepare = Boolean(file) && !processing;
  const canExtract =
    Boolean(file && prepared) &&
    !processing &&
    !rangeParse.error &&
    selectedPages.length > 0;

  function resetPrepared() {
    prepareJob.reset();
    extractJob.reset();
    setRangeInput("1");
  }

  function invalidateExtract() {
    if (
      extractJob.status === "done" ||
      extractJob.status === "error" ||
      extractJob.status === "cancelled"
    ) {
      extractJob.reset();
    }
  }

  function handleFiles(incoming: File[]) {
    resetPrepared();
    void picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    resetPrepared();
    picker.removeFile(id);
  }

  function handlePrepare() {
    if (!file || !canPrepare) return;
    extractJob.reset();
    setRangeInput("1");
    void prepareJob.run(async (signal, report) => {
      return docxToPdf(file.file, { paper, pageNumbers, signal }, report);
    });
  }

  function handleChangeOption(update: () => void) {
    update();
    resetPrepared();
  }

  function handleRangeChange(value: string) {
    setRangeInput(value);
    invalidateExtract();
  }

  function toggleThumb(pageNumber: number) {
    const next = new Set(selectedPages);
    if (next.has(pageNumber)) {
      next.delete(pageNumber);
    } else {
      next.add(pageNumber);
    }
    const sorted = Array.from(next).sort((a, b) => a - b);
    setRangeInput(formatRangePreview(sorted));
    invalidateExtract();
  }

  function handleExtract() {
    if (!file || !prepared || !canExtract) return;
    const pages = selectedPages;
    void extractJob.run(async (signal, report) => {
      const output = await extractDocxPages(
        file.file,
        { paper, pageNumbers: false, signal },
        pages,
        report,
      );
      return {
        name: rangeName(file.name, output.selectedPages, "pdf"),
        blob: output.blob,
        beforeBytes: file.size,
        afterBytes: output.blob.size,
        note: t(
          `Halaman ${formatRangePreview(output.selectedPages)} diambil dari ${formatCount(output.pages)} halaman terpilih (${formatCount(prepared.pages)} halaman dokumen).`,
          `Pages ${formatRangePreview(output.selectedPages)} extracted, ${formatCount(output.pages)} selected of ${formatCount(prepared.pages)} document pages.`,
        ),
      } satisfies ResultFile;
    });
  }

  function handleCancel() {
    if (prepareJob.isProcessing) prepareJob.cancel();
    if (extractJob.isProcessing) extractJob.cancel();
  }

  const summaryItems = [
    {
      label: t("File", "File"),
      value: file ? file.name : t("Belum ada", "None"),
      title: file?.name,
    },
    {
      label: t("Jenis", "Type"),
      value: file?.detail ?? "-",
    },
    {
      label: t("Ukuran", "Size"),
      value: file ? formatBytes(file.size) : "-",
    },
    {
      label: t("Halaman PDF", "PDF pages"),
      value: prepared ? formatCount(prepared.pages) : "-",
    },
    {
      label: t("Halaman dipilih", "Pages selected"),
      value:
        selectedPages.length > 0 && !rangeParse.error
          ? formatRangePreview(selectedPages)
          : "-",
    },
  ];

  const activeError = prepareJob.error ?? extractJob.error;
  const activeStatus = preparing ? prepareJob.status : extractJob.status;
  const actionLabel = prepared
    ? t("Ambil halaman", "Extract pages")
    : t("Siapkan halaman", "Prepare pages");
  const actionDisabled = prepared ? !canExtract : !canPrepare;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={DOCX_ACCEPT}
                onFiles={handleFiles}
                disabled={processing || picker.isReading}
                compact={Boolean(file)}
                title={
                  file
                    ? t("Ganti dokumen Word", "Replace the Word document")
                    : t("Tarik dokumen Word ke sini", "Drop a Word document here")
                }
                hint={
                  file
                    ? t(
                        "Tekan Siapkan halaman untuk menghitung halaman PDF.",
                        "Press Prepare pages to count the PDF pages.",
                      )
                    : t(
                        "Satu file .docx, maksimal 50 MB. Dokumen diubah ke PDF dulu agar batas halamannya pasti.",
                        "One .docx file, up to 50 MB. The document is converted to PDF first so page boundaries are exact.",
                      )
                }
                buttonLabel={
                  file ? t("Ganti Word", "Replace Word") : t("Pilih Word", "Select Word")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={picker.errors}
                  onDismiss={picker.clearErrors}
                />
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
              ) : null}
            </div>

            {prepared && preparedSource ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-medium text-paper-900">
                    {t(
                      `Dokumen siap: ${formatCount(prepared.pages)} halaman`,
                      `Ready: ${formatCount(prepared.pages)} pages`,
                    )}
                  </h2>
                  <span className="num text-xs text-paper-600">
                    {t(
                      "Pilih halaman lewat thumbnail atau rentang",
                      "Pick pages via thumbnails or a range",
                    )}
                  </span>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="word-extract-range"
                    className="mb-2 block text-sm font-medium text-paper-900"
                  >
                    {t("Halaman yang diambil", "Pages to extract")}
                  </label>
                  <TextInput
                    id="word-extract-range"
                    value={rangeInput}
                    onChange={(event) => handleRangeChange(event.target.value)}
                    disabled={processing}
                    placeholder={t("contoh: 1, 3-5", "e.g. 1, 3-5")}
                    aria-invalid={rangeParse.error ? true : undefined}
                    aria-describedby="word-extract-range-hint"
                    className={rangeParse.error ? "border-danger-500" : ""}
                  />
                  <p
                    id="word-extract-range-hint"
                    className={`mt-2 text-xs leading-relaxed ${rangeParse.error ? "text-danger-500" : "text-paper-600"}`}
                  >
                    {rangeParse.error ??
                      t(
                        "Contoh: 1 untuk satu halaman, 2-4 untuk beberapa halaman berurutan, atau 1, 3, 7-9.",
                        "Examples: 1 for a single page, 2-4 for a range, or 1, 3, 7-9.",
                      )}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRangeChange("1")}
                      disabled={processing}
                    >
                      {t("Halaman pertama", "First page")}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRangeChange(String(total))}
                      disabled={processing || total === 0}
                    >
                      {t("Halaman terakhir", "Last page")}
                    </Button>
                    {total > 1 ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleRangeChange(`1-${total}`)}
                        disabled={processing}
                      >
                        {t("Semua halaman", "All pages")}
                      </Button>
                    ) : null}
                    {rangeInput.trim() ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRangeChange("")}
                        disabled={processing}
                      >
                        {t("Kosongkan", "Clear")}
                      </Button>
                    ) : null}
                  </div>
                  {rangeParse.duplicates.length > 0 ? (
                    <p className="mt-2 text-xs text-paper-600">
                      {t(
                        `Halaman duplikat diabaikan: ${formatRangePreview(rangeParse.duplicates)}.`,
                        `Duplicate pages ignored: ${formatRangePreview(rangeParse.duplicates)}.`,
                      )}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5">
                  {thumbnailState.error ? (
                    <Alert tone="warning" title={t("Pratinjau tidak tersedia", "Preview unavailable")}>
                      {t(
                        "Halaman tetap bisa dipilih lewat kolom rentang di atas.",
                        "You can still pick pages with the range field above.",
                      )}
                    </Alert>
                  ) : thumbnailState.thumbs.length === 0 ? (
                    <p className="num text-xs text-paper-600">
                      {t(
                        `Memuat pratinjau halaman ${Math.round(thumbnailState.progress)}%...`,
                        `Loading page previews ${Math.round(thumbnailState.progress)}%...`,
                      )}
                    </p>
                  ) : (
                    <PageThumbnailGrid
                      thumbs={thumbnailState.thumbs}
                      selected={selectedSet}
                      onToggle={toggleThumb}
                      label={t("Klik halaman untuk memilih", "Click pages to select")}
                    />
                  )}
                  {total > MAX_THUMBS ? (
                    <p className="mt-2 text-xs text-paper-600">
                      {t(
                        `Pratinjau menampilkan ${MAX_THUMBS} halaman pertama. Gunakan kolom rentang untuk halaman lain.`,
                        `Previews cover the first ${MAX_THUMBS} pages. Use the range field for later pages.`,
                      )}
                    </p>
                  ) : null}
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
                    "Kenapa dua tahap? Word tidak menyimpan batas halaman tetap. Utilo mengubah DOCX menjadi PDF agar jumlah halaman pasti, lalu mengambil halaman pilihanmu sebagai PDF baru.",
                    "Why two steps? Word does not store fixed page boundaries. Utilo converts the DOCX to PDF so page counts are exact, then extracts your chosen pages as a new PDF.",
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
              <Fieldset legend={t("Ukuran kertas", "Paper size")}>
                <RadioChips
                  name="word-extract-paper"
                  label={t("Ukuran kertas", "Paper size")}
                  value={paper}
                  options={PAPER_OPTIONS.map((option) =>
                    option.value === "auto"
                      ? { ...option, label: t("Otomatis", "Auto") }
                      : option,
                  )}
                  onChange={(value) => {
                    handleChangeOption(() => setPaper(value as DocxPaper));
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
                <input
                  type="checkbox"
                  checked={pageNumbers}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    handleChangeOption(() => setPageNumbers(checked));
                  }}
                  disabled={processing}
                  className="h-5 w-5 accent-accent-solid"
                />
                <span>{t("Tambahkan nomor halaman di PDF", "Add page numbers to the PDF")}</span>
              </label>

              <p className="num mt-2 text-[11px] leading-relaxed text-paper-600">
                {t(
                  `Kertas ${paperLabel}. Mengubah pilihan akan mengulang penyiapan halaman.`,
                  `Paper ${paperLabel}. Changing options restarts page preparation.`,
                )}
              </p>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={
                    preparing
                      ? prepareJob.progress.value
                      : extractJob.progress.value
                  }
                  label={
                    preparing
                      ? t("Menyiapkan halaman", "Preparing pages")
                      : t("Mengambil halaman", "Extracting pages")
                  }
                  detail={
                    preparing
                      ? prepareJob.progress.label
                      : extractJob.progress.label
                  }
                  onCancel={handleCancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={prepared ? handleExtract : handlePrepare}
                  disabled={actionDisabled}
                >
                  {actionLabel}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t(
                    "Pilih dokumen Word dulu untuk menyiapkan halaman.",
                    "Select a Word document first to prepare its pages.",
                  )}
                </WorkbenchNote>
              ) : !prepared ? (
                <WorkbenchNote>
                  {t(
                    "Penyiapan mengubah DOCX ke PDF di perangkatmu dan menunjukkan jumlah halaman.",
                    "Preparation converts the DOCX to PDF on your device and shows how many pages it has.",
                  )}
                </WorkbenchNote>
              ) : rangeParse.error ? (
                <WorkbenchNote>{rangeParse.error}</WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Hasil berupa PDF berisi halaman ${formatRangePreview(selectedPages) || "-"} saja.`,
                    `The result is a PDF containing only pages ${formatRangePreview(selectedPages) || "-"}.`,
                  )}
                </WorkbenchNote>
              )}

              {activeError ? (
                <div className="mt-4">
                  <ErrorAlerts
                    errors={[activeError]}
                    onDismiss={() => {
                      prepareJob.reset();
                      extractJob.reset();
                    }}
                  />
                </div>
              ) : null}

              {activeStatus === "cancelled" ? (
                <div className="mt-4">
                  <Alert tone="info" title={t("Diproses dihentikan", "Processing stopped")}>
                    {t(
                      "Dokumen asli tetap ada dan bisa disiapkan ulang.",
                      "Your original document is untouched and can be prepared again.",
                    )}
                  </Alert>
                </div>
              ) : null}

              {file ? (
                <p className="mt-4 text-[11px] leading-relaxed text-paper-600">
                  {t(
                    "Hasil akhir berupa PDF, bukan DOCX. Jumlah halaman mengikuti hasil konversi Utilo.",
                    "The final output is PDF, not DOCX. Page count follows Utilo's conversion.",
                  )}
                </p>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          extractJob.result ? (
            <ResultCard
              result={extractJob.result}
              onAgain={() => {
                extractJob.reset();
              }}
              onClear={() => {
                extractJob.reset();
              }}
            />
          ) : null
        }
      />

      {file && !processing && !extractJob.result ? (
        <StickyActionBar
          countLabel={
            prepared
              ? rangeParse.error
                ? rangeParse.error
                : t(
                    `Halaman ${formatRangePreview(selectedPages) || "-"} / ${total}`,
                    `Pages ${formatRangePreview(selectedPages) || "-"} / ${total}`,
                  )
              : t(`${prepared ? total : 0} halaman siap`, `${total} pages ready`)
          }
          buttonLabel={actionLabel}
          onClick={prepared ? handleExtract : handlePrepare}
          disabled={actionDisabled}
        />
      ) : null}
    </ToolPage>
  );
}
