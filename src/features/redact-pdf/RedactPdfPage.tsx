import { Eraser, EyeOff, ShieldCheck, Trash2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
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
import { ProgressBar } from "../../components/ui/ProgressBar";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { buildPdfSource } from "../../lib/files/source";
import { formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { redactPdfPages, type RedactBox } from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const MAX_THUMBS = 60;
const MIN_BOX = 0.012;

type BoxMap = Record<number, RedactBox[]>;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function RedactPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("redact-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildPdfSource(file, limits), [limits]);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [boxes, setBoxes] = useState<BoxMap>({});
  const [activePage, setActivePage] = useState(1);
  const [draft, setDraft] = useState<RedactBox | null>(null);

  const surfaceRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const draftRef = useRef<RedactBox | null>(null);

  const file = picker.files[0];
  const thumbs = usePdfThumbs(file, MAX_THUMBS);
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;
  const resetJob = job.reset;

  useEffect(() => {
    setBoxes({});
    setActivePage(1);
    setDraft(null);
    draftRef.current = null;
    startRef.current = null;
    resetJob();
  }, [file, resetJob]);

  const activeThumb = thumbs.thumbs.find((thumb) => thumb.pageNumber === activePage);
  const activeBoxes = boxes[activePage] ?? [];
  const totalBoxes = useMemo(
    () => Object.values(boxes).reduce((sum, list) => sum + list.length, 0),
    [boxes],
  );
  const coveredPages = useMemo(
    () => Object.values(boxes).filter((list) => list.length > 0).length,
    [boxes],
  );
  const disabled = processing || !file || totalBoxes === 0;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function relativePoint(event: ReactPointerEvent<HTMLDivElement>) {
    const surface = surfaceRef.current;
    if (!surface) return null;
    const rect = surface.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: clamp01((event.clientX - rect.left) / rect.width),
      y: clamp01((event.clientY - rect.top) / rect.height),
    };
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (processing) return;
    const point = relativePoint(event);
    if (!point) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    startRef.current = point;
    const next = { x: point.x, y: point.y, width: 0, height: 0 };
    draftRef.current = next;
    setDraft(next);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = startRef.current;
    if (!start) return;
    const point = relativePoint(event);
    if (!point) return;
    const next = {
      x: Math.min(start.x, point.x),
      y: Math.min(start.y, point.y),
      width: Math.abs(point.x - start.x),
      height: Math.abs(point.y - start.y),
    };
    draftRef.current = next;
    setDraft(next);
  }

  function handlePointerUp() {
    const start = startRef.current;
    const box = draftRef.current;
    startRef.current = null;
    draftRef.current = null;
    setDraft(null);
    if (!start || !box) return;
    if (box.width < MIN_BOX || box.height < MIN_BOX) return;

    setBoxes((current) => {
      const list = current[activePage] ?? [];
      return { ...current, [activePage]: [...list, box] };
    });
    invalidate();
  }

  function removeBox(pageNumber: number, index: number) {
    setBoxes((current) => {
      const list = (current[pageNumber] ?? []).filter((_, position) => position !== index);
      const next = { ...current };
      if (list.length > 0) next[pageNumber] = list;
      else delete next[pageNumber];
      return next;
    });
    invalidate();
  }

  function clearActivePage() {
    setBoxes((current) => {
      if (!current[activePage]) return current;
      const next = { ...current };
      delete next[activePage];
      return next;
    });
    invalidate();
  }

  function clearAll() {
    setBoxes({});
    setDraft(null);
    draftRef.current = null;
    invalidate();
  }

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleProcess() {
    if (!file || disabled) return;
    const snapshot = boxes;

    void job.run(async (signal, report) => {
      const result = await redactPdfPages(file.file, snapshot, report, signal);

      return {
        name: sanitizeFileName(`${baseName(file.name)}-${t("tersensor", "redacted")}.pdf`),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.boxes)} area ditutup di ${formatCount(result.pages)} halaman.`,
          `${formatCount(result.boxes)} areas covered across ${formatCount(result.pages)} pages.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(total) },
        { label: t("Blok sensor", "Redaction boxes"), value: formatCount(totalBoxes) },
        { label: t("Halaman tertutup", "Covered pages"), value: formatCount(coveredPages) },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Blok sensor", "Redaction boxes"), value: "0" },
        { label: t("Halaman tertutup", "Covered pages"), value: "0" },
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
                  file ? t("Ganti PDF", "Replace PDF") : t("Tarik PDF ke sini", "Drop a PDF here")
                }
                hint={
                  file
                    ? t(
                        "Pilih file lain untuk mengganti PDF. Blok sensor akan direset.",
                        "Pick another file to replace the PDF. Drawn boxes will be reset.",
                      )
                    : t("Atau pilih dari perangkat.", "Or pick from your device.")
                }
                buttonLabel={file ? t("Ganti file", "Replace file") : t("Pilih PDF", "Select PDF")}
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
                    onRemove={(id) => {
                      job.reset();
                      picker.removeFile(id);
                    }}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <EyeOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Tarik kotak di atas halaman untuk menutup data sensitif.",
                    "Drag a box over the page to cover sensitive data.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                {thumbs.error ? (
                  <ErrorAlerts errors={[thumbs.error]} onDismiss={thumbs.clearError} />
                ) : thumbs.thumbs.length === 0 ? (
                  <ProgressBar
                    value={thumbs.progress}
                    label={t("Menyiapkan pratinjau", "Preparing previews")}
                    detail={t(`Halaman ${formatCount(total)}`, `${formatCount(total)} pages`)}
                  />
                ) : (
                  <>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-medium text-paper-900">
                        {t("Tarik untuk menutup area", "Drag to cover an area")}
                      </h3>
                      <span className="num text-[11px] text-paper-600">
                        {t(
                          `Halaman ${activePage} dari ${formatCount(thumbs.thumbs.length)}`,
                          `Page ${activePage} of ${formatCount(thumbs.thumbs.length)}`,
                        )}
                      </span>
                    </div>

                    <div
                      aria-label={t("Pilih halaman", "Choose a page")}
                      className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2"
                    >
                      {thumbs.thumbs.map((thumb) => {
                        const count = boxes[thumb.pageNumber]?.length ?? 0;
                        const isActive = thumb.pageNumber === activePage;
                        return (
                          <button
                            key={thumb.pageNumber}
                            type="button"
                            aria-pressed={isActive}
                            aria-label={t(`Halaman ${thumb.pageNumber}`, `Page ${thumb.pageNumber}`)}
                            onClick={() => setActivePage(thumb.pageNumber)}
                            disabled={processing}
                            className={[
                              "relative h-16 w-12 shrink-0 overflow-hidden rounded-[4px] border transition-colors duration-150",
                              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
                              isActive
                                ? "border-accent-500 ring-1 ring-accent-500"
                                : "border-paper-300 hover:border-accent-400",
                            ].join(" ")}
                          >
                            <img
                              src={thumb.dataUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                            <span className="num absolute bottom-0 left-0 bg-paper-900/70 px-1 text-[10px] text-white">
                              {thumb.pageNumber}
                            </span>
                            {count > 0 ? (
                              <span className="num absolute right-0 top-0 bg-accent-solid px-1 text-[10px] font-medium text-white">
                                {count}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mx-auto mt-4 w-full max-w-[420px]">
                      <div className="relative select-none overflow-hidden rounded-[6px] border border-paper-200 bg-white">
                        {activeThumb ? (
                          <img
                            src={activeThumb.dataUrl}
                            alt={t(
                              `Halaman ${activePage}`,
                              `Page ${activePage}`,
                            )}
                            width={activeThumb.width}
                            height={activeThumb.height}
                            draggable={false}
                            className="block h-auto w-full"
                          />
                        ) : null}

                        {activeBoxes.map((box, index) => (
                          <div
                            key={`box-${index}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute bg-[#0b0b0b]"
                            style={{
                              left: `${box.x * 100}%`,
                              top: `${box.y * 100}%`,
                              width: `${box.width * 100}%`,
                              height: `${box.height * 100}%`,
                            }}
                          />
                        ))}

                        {draft && (draft.width > 0 || draft.height > 0) ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute border border-dashed border-accent-500 bg-[#0b0b0b]/70"
                            style={{
                              left: `${draft.x * 100}%`,
                              top: `${draft.y * 100}%`,
                              width: `${draft.width * 100}%`,
                              height: `${draft.height * 100}%`,
                            }}
                          />
                        ) : null}

                        <div
                          ref={surfaceRef}
                          onPointerDown={handlePointerDown}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerUp}
                          aria-label={t("Area menggambar blok sensor", "Redaction drawing area")}
                          className="absolute inset-0 cursor-crosshair touch-none"
                        />
                      </div>
                    </div>

                    <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                      {activeBoxes.length > 0
                        ? t(
                            `${formatCount(activeBoxes.length)} area ditandai di halaman ini.`,
                            `${formatCount(activeBoxes.length)} areas marked on this page.`,
                          )
                        : t(
                            "Tarik di atas halaman untuk menandai area yang ditutup.",
                            "Drag over the page to mark the area to cover.",
                          )}
                    </p>

                    {total > MAX_THUMBS ? (
                      <p className="num mt-2 text-[11px] leading-relaxed text-paper-600">
                        {t(
                          `Navigasi ${MAX_THUMBS} halaman pertama. Halaman berikutnya belum tersedia di pratinjau.`,
                          `Navigation covers the first ${MAX_THUMBS} pages. Later pages are not yet available in the preview.`,
                        )}
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}

            <Alert tone="warning" title={t("Cara kerja sensor", "How redaction works")}>
              {t(
                "Blok hitam ditambahkan sebagai lapisan di atas halaman. Teks di bawahnya masih tersimpan di dalam struktur PDF, jadi blok ini menyamarkan tampilan, bukan menghapus data dari file.",
                "Black boxes are added as a layer on top of the page. The text underneath still exists in the PDF structure, so the box hides it visually rather than removing the data from the file.",
              )}
            </Alert>
          </>
        }
        aside={
          <>
            <SummaryList items={summaryItems} />

            <AsideBlock>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-paper-900">
                  {t(`Area di halaman ${activePage}`, `Areas on page ${activePage}`)}
                </h3>
                {activeBoxes.length > 0 ? (
                  <Button
                    variant="ghost"
                    onClick={clearActivePage}
                    disabled={processing}
                    icon={<Eraser className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {t("Bersihkan", "Clear")}
                  </Button>
                ) : null}
              </div>

              {activeBoxes.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {activeBoxes.map((box, index) => (
                    <li
                      key={`item-${index}`}
                      className="flex items-center justify-between gap-2 rounded-card border border-paper-200 bg-paper-50 px-3 py-2"
                    >
                      <span className="num text-[11px] text-paper-700">
                        {t("Kotak", "Box")} {index + 1}
                        {" · "}
                        {Math.round(box.width * 100)}% x {Math.round(box.height * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => removeBox(activePage, index)}
                        disabled={processing}
                        aria-label={t(`Hapus kotak ${index + 1}`, `Remove box ${index + 1}`)}
                        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control text-danger-500 transition-colors duration-150 hover:bg-danger-50 disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Belum ada area di halaman ini. Tarik kotak pada pratinjau.",
                    "No areas on this page yet. Drag a box on the preview.",
                  )}
                </p>
              )}

              {totalBoxes > 0 ? (
                <Button
                  variant="ghost"
                  onClick={clearAll}
                  disabled={processing}
                  className="mt-3"
                  icon={<Eraser className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {t("Bersihkan semua halaman", "Clear all pages")}
                </Button>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menutup area sensor", "Applying redaction")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Simpan PDF sensor", "Save redacted PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : totalBoxes === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Tandai minimal satu area yang ingin ditutup.",
                    "Mark at least one area to cover.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `${formatCount(totalBoxes)} area siap ditutup di ${formatCount(coveredPages)} halaman.`,
                    `${formatCount(totalBoxes)} areas ready across ${formatCount(coveredPages)} pages.`,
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
            `${formatCount(totalBoxes)} area di ${formatCount(coveredPages)} halaman`,
            `${formatCount(totalBoxes)} areas on ${formatCount(coveredPages)} pages`,
          )}
          buttonLabel={t("Simpan PDF sensor", "Save redacted PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}

      <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
        {t(
          "Seluruh proses berjalan di perangkatmu. Tidak ada file yang diunggah ke server.",
          "Everything runs on your device. No file is uploaded to a server.",
        )}
      </p>
    </ToolPage>
  );
}
