import { ChevronDown, ChevronUp, ListOrdered, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { reorderPdfPages } from "../../lib/pdf/edit";
import type { PageThumb, ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const MAX_THUMBS = 100;

function move<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function PageOrderRow({
  thumb,
  pageNumber,
  position,
  total,
  onMove,
  disabled,
}: {
  thumb?: PageThumb;
  pageNumber: number;
  position: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  disabled: boolean;
}) {
  const { t } = useLocale();

  return (
    <li className="flex items-center gap-3 px-3 py-2">
      <span className="num w-6 shrink-0 text-[11px] text-paper-500">
        {String(position + 1).padStart(2, "0")}
      </span>
      {thumb ? (
        <img
          src={thumb.dataUrl}
          alt=""
          width={thumb.width}
          height={thumb.height}
          loading="lazy"
          decoding="async"
          className="h-14 w-auto shrink-0 rounded-[3px] border border-paper-200 bg-white object-contain"
        />
      ) : (
        <span className="flex h-14 w-11 shrink-0 items-center justify-center rounded-[3px] border border-paper-200 bg-paper-50">
          <ListOrdered className="h-4 w-4 text-paper-500" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-paper-900">
          {t(`Halaman ${pageNumber}`, `Page ${pageNumber}`)}
        </span>
        <span className="num mt-0.5 block text-[11px] text-paper-600">
          {t(
            `Posisi ${position + 1} dari ${total}`,
            `Position ${position + 1} of ${total}`,
          )}
        </span>
      </span>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={disabled || position === 0}
          aria-label={t(`Naikkan halaman ${pageNumber}`, `Move page ${pageNumber} up`)}
          className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-control border border-paper-400 bg-surface text-paper-700 transition-colors duration-150 hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={disabled || position === total - 1}
          aria-label={t(`Turunkan halaman ${pageNumber}`, `Move page ${pageNumber} down`)}
          className="inline-flex h-11 w-9 cursor-pointer items-center justify-center rounded-control border border-paper-400 bg-surface text-paper-700 transition-colors duration-150 hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export function ReorderPagesPage() {
  const { locale, t } = useLocale();
  const tool = getTool("reorder-pages", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [order, setOrder] = useState<number[]>([]);

  const file = picker.files[0];
  const thumbnails = usePdfThumbs(file, MAX_THUMBS);
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;

  const resetJob = job.reset;

  useEffect(() => {
    if (!file) {
      setOrder([]);
      return;
    }

    setOrder(Array.from({ length: file.pages ?? 0 }, (_, index) => index + 1));
    resetJob();
  }, [file, resetJob]);

  const thumbByPage = useMemo(() => {
    const map = new Map<number, PageThumb>();
    for (const thumb of thumbnails.thumbs) map.set(thumb.pageNumber, thumb);
    return map;
  }, [thumbnails.thumbs]);

  const orderChanged = order.some((page, index) => page !== index + 1);
  const disabled = processing || !file || order.length === 0 || !orderChanged;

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

  function movePage(index: number, direction: -1 | 1) {
    setOrder((current) => move(current, index, index + direction));
    invalidate();
  }

  function handleReverse() {
    setOrder((current) => current.slice().reverse());
    invalidate();
  }

  function handleRestore() {
    setOrder(Array.from({ length: total }, (_, index) => index + 1));
    invalidate();
  }

  function handleProcess() {
    if (!file || disabled) return;
    const pages = order;

    void job.run(async (signal, report) => {
      const result = await reorderPdfPages(file.file, pages, report, signal);

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("urutan-baru", "reordered")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman disusun ulang. ${
            orderChanged ? "Urutan baru diterapkan." : "Urutan asli dipertahankan."
          }`,
          `${formatCount(result.pages)} pages arranged. ${
            orderChanged ? "New order applied." : "Original order kept."
          }`,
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
          label: t("Urutan", "Order"),
          value: orderChanged
            ? t("Diubah", "Modified")
            : t("Sama seperti asli", "Original"),
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Urutan", "Order"), value: "-" },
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
                  <ListOrdered className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Semua halaman ikut ke hasil. Ubah urutannya dengan tombol naik dan turun.",
                    "All pages are included in the output. Adjust order using the up and down buttons.",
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
                ) : thumbnails.thumbs.length === 0 ? (
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t("Menyiapkan pratinjau halaman.", "Preparing page previews.")}
                  </p>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-medium text-paper-900">
                          {t("Urutan halaman", "Page order")}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-paper-600">
                          {t(
                            "Halaman paling atas akan menjadi halaman pertama.",
                            "The top item becomes the first page.",
                          )}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          onClick={handleReverse}
                          disabled={processing || total < 2}
                        >
                          {t("Balik urutan", "Reverse order")}
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={handleRestore}
                          disabled={processing || !orderChanged}
                        >
                          {t("Urutan asli", "Original order")}
                        </Button>
                      </div>
                    </div>

                    <ol className="mt-4 max-h-[460px] divide-y divide-paper-200 overflow-y-auto rounded-card border border-paper-200">
                      {order.map((page, index) => {
                        const thumb = thumbByPage.get(page);

                        return (
                          <PageOrderRow
                            key={page}
                            thumb={thumb}
                            pageNumber={page}
                            position={index}
                            total={order.length}
                            onMove={(direction) => movePage(index, direction)}
                            disabled={processing}
                          />
                        );
                      })}
                    </ol>

                    {total > MAX_THUMBS ? (
                      <p className="num mt-3 text-[11px] leading-relaxed text-paper-600">
                        {t(
                          `Pratinjau ${MAX_THUMBS} halaman pertama. Halaman lain tetap bisa diurutkan lewat tombol.`,
                          `Showing previews for the first ${MAX_THUMBS} pages. Other pages can still be reordered with the buttons.`,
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
                    "Halaman disalin apa adanya. Teks, gambar, dan kualitas tidak berubah.",
                    "Pages are copied as-is. Text, images, and quality stay intact.",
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
                  label={t("Menyusun halaman", "Reordering pages")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Susun halaman", "Reorder pages")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : !orderChanged ? (
                <WorkbenchNote>
                  {t(
                    "Urutan masih sama seperti aslinya. Ubah dengan tombol naik dan turun lalu tekan Susun.",
                    "Order still matches the original. Rearrange with the up and down buttons, then press Reorder.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Urutan baru akan dipakai saat menyusun PDF.",
                    "The new page order will be saved into the output PDF.",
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
            `${formatCount(total)} halaman / ${
              orderChanged ? "urutan baru" : "urutan asli"
            }`,
            `${formatCount(total)} pages / ${
              orderChanged ? "reordered" : "original order"
            }`,
          )}
          buttonLabel={t("Susun halaman", "Reorder pages")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
