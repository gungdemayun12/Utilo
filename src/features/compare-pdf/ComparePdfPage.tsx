import { Check, GitCompareArrows, ShieldCheck, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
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
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount, formatPercent } from "../../lib/format/bytes";
import {
  comparePdfs,
  type PageComparison,
  type PdfComparison,
} from "../../lib/pdf/compare";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

function statusLabel(
  page: PageComparison,
  t: (id: string, en: string) => string,
): string {
  if (page.status === "added") return t("Hanya di B", "Only in B");
  if (page.status === "removed") return t("Hanya di A", "Only in A");
  if (page.status === "same") return t("Sama", "Identical");
  return t("Berbeda", "Different");
}

function statusTone(
  page: PageComparison,
): "success" | "warning" | "neutral" {
  if (page.status === "same") return "success";
  if (page.status === "different") return "warning";
  return "neutral";
}

export function ComparePdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("compare-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );

  const pickerA = useFilePicker({ multiple: false, maxFiles: 1, build });
  const pickerB = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<PdfComparison>();

  const [activePage, setActivePage] = useState<number | null>(null);

  const fileA = pickerA.files[0];
  const fileB = pickerB.files[0];
  const processing = job.isProcessing;
  const ready = Boolean(fileA && fileB) && !processing;

  async function handleFilesA(incoming: File[]) {
    job.reset();
    setActivePage(null);
    await pickerA.addFiles(incoming);
  }

  async function handleFilesB(incoming: File[]) {
    job.reset();
    setActivePage(null);
    await pickerB.addFiles(incoming);
  }

  function handleProcess() {
    if (!fileA || !fileB || processing) return;

    void job.run(async (signal, report) => {
      report({ value: 2, label: t("Membaca dua PDF...", "Reading both PDFs...") });
      return comparePdfs(fileA.file, fileB.file, { signal }, (event) =>
        report({ value: 2 + event.value * 0.96, label: event.label }),
      );
    });
  }

  const result = job.result;
  const selected =
    result?.pages.find((page) => page.pageNumber === activePage) ??
    result?.pages.find((page) => page.status !== "same") ??
    result?.pages[0] ??
    null;

  const summaryItems = [
    {
      label: "PDF A",
      value: fileA ? fileA.name : t("Belum ada", "None"),
      title: fileA?.name,
    },
    {
      label: "PDF B",
      value: fileB ? fileB.name : t("Belum ada", "None"),
      title: fileB?.name,
    },
    {
      label: t("Halaman", "Pages"),
      value:
        fileA && fileB
          ? `${formatCount(fileA.pages ?? 0)} vs ${formatCount(fileB.pages ?? 0)}`
          : "-",
    },
    {
      label: t("Kemiripan", "Similarity"),
      value: result ? formatPercent(result.similarity * 100) : "-",
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h3 className="num text-[11px] tracking-wide text-paper-500">PDF A</h3>
                <div className="mt-2">
                  <Dropzone
                    accept={PDF_ACCEPT}
                    onFiles={(incoming) => void handleFilesA(incoming)}
                    disabled={processing}
                    compact={Boolean(fileA)}
                    title={fileA ? t("Ganti PDF A", "Replace PDF A") : t("PDF A", "PDF A")}
                    hint={
                      fileA
                        ? t("Pilih file lain untuk mengganti.", "Choose another file to replace.")
                        : t("Versi asli atau versi lama.", "The original or older version.")
                    }
                    buttonLabel={
                      fileA ? t("Ganti file", "Replace file") : t("Pilih PDF A", "Select PDF A")
                    }
                  />
                </div>
                <div className="mt-3 space-y-2">
                  <ErrorAlerts errors={pickerA.errors} onDismiss={pickerA.clearErrors} />
                </div>
                {fileA ? (
                  <div className="mt-3">
                    <FileList
                      files={pickerA.files}
                      label={t("File A", "File A")}
                      onRemove={(id) => {
                        job.reset();
                        pickerA.removeFile(id);
                      }}
                      disabled={processing}
                    />
                  </div>
                ) : null}
              </div>

              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h3 className="num text-[11px] tracking-wide text-paper-500">PDF B</h3>
                <div className="mt-2">
                  <Dropzone
                    accept={PDF_ACCEPT}
                    onFiles={(incoming) => void handleFilesB(incoming)}
                    disabled={processing}
                    compact={Boolean(fileB)}
                    title={fileB ? t("Ganti PDF B", "Replace PDF B") : t("PDF B", "PDF B")}
                    hint={
                      fileB
                        ? t("Pilih file lain untuk mengganti.", "Choose another file to replace.")
                        : t("Versi baru atau versi pembanding.", "The newer or comparison version.")
                    }
                    buttonLabel={
                      fileB ? t("Ganti file", "Replace file") : t("Pilih PDF B", "Select PDF B")
                    }
                  />
                </div>
                <div className="mt-3 space-y-2">
                  <ErrorAlerts errors={pickerB.errors} onDismiss={pickerB.clearErrors} />
                </div>
                {fileB ? (
                  <div className="mt-3">
                    <FileList
                      files={pickerB.files}
                      label={t("File B", "File B")}
                      onRemove={(id) => {
                        job.reset();
                        pickerB.removeFile(id);
                      }}
                      disabled={processing}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            {fileA && fileB ? (
              <p className="num text-[11px] leading-relaxed text-paper-600">
                {t(
                  `Membandingkan ${formatBytes(fileA.size)} dan ${formatBytes(fileB.size)}. Tidak ada file yang dikirim ke server.`,
                  `Comparing ${formatBytes(fileA.size)} and ${formatBytes(fileB.size)}. No file is sent to a server.`,
                )}
              </p>
            ) : (
              <p className="flex gap-2 text-xs leading-relaxed text-paper-600">
                <GitCompareArrows className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {t(
                  "Tarik dua PDF untuk melihat halaman mana yang berubah, lengkap dengan perbedaan teks dan area yang bergeser.",
                  "Drop two PDFs to see which pages changed, with text differences and shifted areas.",
                )}
              </p>
            )}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Perbandingan visual memakai thumbnail beresolusi rendah. Perubahan kecil seperti satu tanda baca mungkin tidak terdeteksi di gambar, tetapi tetap terlihat di perbandingan teks.",
                    "Visual comparison uses low-resolution thumbnails. Tiny changes like a single punctuation mark may not show in the image, but they still appear in the text comparison.",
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
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membandingkan PDF", "Comparing PDFs")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={!ready}>
                  {t("Bandingkan PDF", "Compare PDFs")}
                </Button>
              )}

              {!fileA || !fileB ? (
                <WorkbenchNote>
                  {t(
                    "Siapkan PDF A dan PDF B terlebih dahulu.",
                    "Add both PDF A and PDF B first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Hasil menampilkan status tiap halaman tanpa mengubah kedua file.",
                    "The result lists each page status without touching either file.",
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
                      "Kedua PDF tetap ada dan bisa dibandingkan ulang.",
                      "Both PDFs are still here and can be compared again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            <section
              aria-labelledby="hasil-banding"
              className="rounded-panel border border-paper-200 bg-surface p-5 shadow-card md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="hasil-banding"
                    tabIndex={-1}
                    className="text-lg font-medium text-paper-900 focus:outline-none"
                  >
                    {t("Hasil perbandingan", "Comparison result")}
                  </h2>
                  <p className="mt-1 text-sm text-paper-600">
                    {t(
                      `${formatCount(result.identicalPages)} halaman sama, ${formatCount(result.differentPages)} berbeda, kemiripan ${formatPercent(result.similarity * 100)}.`,
                      `${formatCount(result.identicalPages)} identical pages, ${formatCount(result.differentPages)} different, similarity ${formatPercent(result.similarity * 100)}.`,
                    )}
                  </p>
                </div>
                <Badge tone={result.differentPages === 0 ? "success" : "warning"}>
                  {result.differentPages === 0
                    ? t("Identik", "Identical")
                    : t(`${result.differentPages} beda`, `${result.differentPages} diff`)}
                </Badge>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[260px_1fr]">
                <ul className="max-h-[420px] divide-y divide-paper-200 overflow-y-auto rounded-card border border-paper-200">
                  {result.pages.map((page) => {
                    const isActive = selected?.pageNumber === page.pageNumber;
                    return (
                      <li key={page.pageNumber}>
                        <button
                          type="button"
                          onClick={() => setActivePage(page.pageNumber)}
                          aria-current={isActive ? "true" : undefined}
                          className={[
                            "flex min-h-12 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors duration-150",
                            isActive ? "bg-accent-50" : "hover:bg-paper-100",
                          ].join(" ")}
                        >
                          <span className="num flex items-center gap-2 text-paper-800">
                            {page.status === "same" ? (
                              <Check
                                className="h-4 w-4 text-accent-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <X
                                className="h-4 w-4 text-warning-500"
                                aria-hidden="true"
                              />
                            )}
                            {t(`Halaman ${page.pageNumber}`, `Page ${page.pageNumber}`)}
                          </span>
                          <span className="num shrink-0 text-[11px] text-paper-600">
                            {formatPercent(page.similarity * 100)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {selected ? (
                  <div className="min-w-0 rounded-card border border-paper-200 bg-paper-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-medium text-paper-900">
                        {t(
                          `Halaman ${selected.pageNumber}`,
                          `Page ${selected.pageNumber}`,
                        )}
                      </h3>
                      <Badge tone={statusTone(selected)}>
                        {statusLabel(selected, t)}
                      </Badge>
                    </div>

                    <dl className="num mt-3 grid gap-1 text-[11px] text-paper-600 sm:grid-cols-2">
                      <div>
                        <dt className="inline">{t("Kemiripan visual", "Visual similarity")}: </dt>
                        <dd className="inline text-paper-800">
                          {formatPercent(selected.similarity * 100)}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline">{t("Kemiripan teks", "Text similarity")}: </dt>
                        <dd className="inline text-paper-800">
                          {formatPercent(selected.textSimilarity * 100)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-paper-700">
                          {t("Teks PDF A", "PDF A text")}
                        </p>
                        <p className="mt-1 max-h-40 overflow-y-auto break-words rounded-[4px] border border-paper-200 bg-surface p-2 text-xs leading-relaxed text-paper-800">
                          {selected.textA || t("(tidak ada teks)", "(no text)")}
                        </p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-paper-700">
                          {t("Teks PDF B", "PDF B text")}
                        </p>
                        <p className="mt-1 max-h-40 overflow-y-auto break-words rounded-[4px] border border-paper-200 bg-surface p-2 text-xs leading-relaxed text-paper-800">
                          {selected.textB || t("(tidak ada teks)", "(no text)")}
                        </p>
                      </div>
                    </div>

                    {selected.regions.length > 0 ? (
                      <div className="mt-4">
                        <p className="text-[11px] font-medium text-paper-700">
                          {t("Area yang berubah", "Changed areas")}
                        </p>
                        <div className="relative mt-2 aspect-[4/5] w-full max-w-[220px] overflow-hidden rounded-[6px] border border-paper-200 bg-surface">
                          {selected.regions.map((region, index) => (
                            <span
                              key={`${selected.pageNumber}-${index}`}
                              aria-hidden="true"
                              className="absolute border border-warning-500 bg-warning-50/60"
                              style={{
                                left: `${region.x * 100}%`,
                                top: `${region.y * 100}%`,
                                width: `${region.width * 100}%`,
                                height: `${region.height * 100}%`,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={job.reset}>
                  {t("Bandingkan lagi", "Compare again")}
                </Button>
                <Button variant="ghost" onClick={job.reset}>
                  {t("Hapus hasil", "Clear result")}
                </Button>
              </div>
            </section>
          ) : null
        }
      />

      {fileA && fileB && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t("PDF A vs PDF B", "PDF A vs PDF B")}
          buttonLabel={t("Bandingkan PDF", "Compare PDFs")}
          onClick={handleProcess}
          disabled={!ready}
        />
      ) : null}
    </ToolPage>
  );
}
