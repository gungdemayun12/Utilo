import { Crop, RotateCcw, ShieldCheck } from "lucide-react";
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
import { Field } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { cropPdfPages, type CropPercent } from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const DEFAULT_CROP: CropPercent = {
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

export function CropPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("crop-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const sides: { key: keyof CropPercent; label: string }[] = [
    { key: "top", label: t("Atas", "Top") },
    { key: "right", label: t("Kanan", "Right") },
    { key: "bottom", label: t("Bawah", "Bottom") },
    { key: "left", label: t("Kiri", "Left") },
  ];

  const [top, setTop] = useStoredState<number>("utilo:crop-pdf:top", DEFAULT_CROP.top);
  const [right, setRight] = useStoredState<number>(
    "utilo:crop-pdf:right",
    DEFAULT_CROP.right,
  );
  const [bottom, setBottom] = useStoredState<number>(
    "utilo:crop-pdf:bottom",
    DEFAULT_CROP.bottom,
  );
  const [left, setLeft] = useStoredState<number>(
    "utilo:crop-pdf:left",
    DEFAULT_CROP.left,
  );

  const file = picker.files[0];
  const preview = usePdfThumbs(file, 1);
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;

  const safeTop = Number.isFinite(top) ? Math.min(80, Math.max(0, Math.round(top))) : 0;
  const safeRight = Number.isFinite(right) ? Math.min(80, Math.max(0, Math.round(right))) : 0;
  const safeBottom = Number.isFinite(bottom) ? Math.min(80, Math.max(0, Math.round(bottom))) : 0;
  const safeLeft = Number.isFinite(left) ? Math.min(80, Math.max(0, Math.round(left))) : 0;

  const hasCrop = safeTop > 0 || safeRight > 0 || safeBottom > 0 || safeLeft > 0;
  const widthLeft = 100 - safeLeft - safeRight;
  const heightLeft = 100 - safeTop - safeBottom;
  const areaValid = widthLeft >= 10 && heightLeft >= 10;
  const disabled = processing || !file || !hasCrop || !areaValid;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function updateSide(key: keyof CropPercent, value: number) {
    if (key === "top") setTop(value);
    else if (key === "right") setRight(value);
    else if (key === "bottom") setBottom(value);
    else setLeft(value);
    invalidate();
  }

  function valueFor(key: keyof CropPercent): number {
    if (key === "top") return top;
    if (key === "right") return right;
    if (key === "bottom") return bottom;
    return left;
  }

  function handleResetMargins() {
    setTop(0);
    setRight(0);
    setBottom(0);
    setLeft(0);
    invalidate();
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
    const crop: CropPercent = {
      top: safeTop,
      right: safeRight,
      bottom: safeBottom,
      left: safeLeft,
    };

    void job.run(async (signal, report) => {
      const result = await cropPdfPages(file.file, crop, report, signal);

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("pangkas", "cropped")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman dipangkas (area ${widthLeft}% x ${heightLeft}%).`,
          `${formatCount(result.pages)} pages cropped (${widthLeft}% x ${heightLeft}% area).`,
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
          label: t("Area tersisa", "Remaining area"),
          value: areaValid ? `${widthLeft}% x ${heightLeft}%` : t("Terlalu kecil", "Too small"),
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        {
          label: t("Area tersisa", "Remaining area"),
          value: areaValid ? `${widthLeft}% x ${heightLeft}%` : t("Terlalu kecil", "Too small"),
        },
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
                  <Crop className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Potong tepi dan margin yang tidak dipakai pada semua halaman.",
                    "Trim unused margins and edges across all pages.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                {preview.error ? (
                  <ErrorAlerts
                    errors={[preview.error]}
                    onDismiss={preview.clearError}
                  />
                ) : preview.thumbs[0] ? (
                  <>
                    <h3 className="text-sm font-medium text-paper-900">
                      {t("Pratinjau area pangkas", "Crop area preview")}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-paper-600">
                      {t(
                        "Bagian yang digelapkan di tepi akan dipotong pada semua halaman.",
                        "Darkened edge regions will be cropped on every page.",
                      )}
                    </p>
                    <div className="mx-auto mt-4 w-full max-w-[320px]">
                      <div className="relative overflow-hidden rounded-[6px] border border-paper-200 bg-white">
                        <img
                          src={preview.thumbs[0].dataUrl}
                          alt={t("Pratinjau halaman pertama", "First page preview")}
                          width={preview.thumbs[0].width}
                          height={preview.thumbs[0].height}
                          className="block h-auto w-full"
                        />
                        {top > 0 ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 right-0 top-0 bg-[#191815]/35"
                            style={{ height: `${top}%` }}
                          />
                        ) : null}
                        {bottom > 0 ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-0 right-0 bg-[#191815]/35"
                            style={{ height: `${bottom}%` }}
                          />
                        ) : null}
                        {left > 0 ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-0 bg-[#191815]/35"
                            style={{
                              top: `${top}%`,
                              bottom: `${bottom}%`,
                              width: `${left}%`,
                            }}
                          />
                        ) : null}
                        {right > 0 ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute right-0 bg-[#191815]/35"
                            style={{
                              top: `${top}%`,
                              bottom: `${bottom}%`,
                              width: `${right}%`,
                            }}
                          />
                        ) : null}
                        {areaValid ? (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute border-2 border-[#1f7a53]"
                            style={{
                              top: `${top}%`,
                              right: `${right}%`,
                              bottom: `${bottom}%`,
                              left: `${left}%`,
                            }}
                          />
                        ) : null}
                      </div>
                    </div>
                    <p className="num mt-3 text-center text-[11px] text-paper-600">
                      {areaValid
                        ? t(
                            `Area dipakai: ${widthLeft}% lebar x ${heightLeft}% tinggi`,
                            `Kept area: ${widthLeft}% width x ${heightLeft}% height`,
                          )
                        : t(
                            "Area pangkas terlalu sempit. Kurangi margin salah satu sisi.",
                            "Crop area is too narrow. Reduce one of the margins.",
                          )}
                    </p>
                  </>
                ) : (
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t(
                      "Menyiapkan pratinjau halaman pertama.",
                      "Preparing first page preview.",
                    )}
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
                    "Margin dihitung dalam persen dari ukuran halaman, lalu diterapkan ke semua halaman PDF.",
                    "Margins are calculated as percentages of the page size and applied across all pages.",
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
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-paper-900">
                  {t("Margin pangkas", "Crop margins")}
                </h3>
                {hasCrop ? (
                  <Button
                    variant="ghost"
                    onClick={handleResetMargins}
                    disabled={processing}
                    icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {t("Reset", "Reset")}
                  </Button>
                ) : null}
              </div>

              <div className="mt-3 space-y-4">
                {sides.map((side) => {
                  const current = valueFor(side.key);
                  return (
                    <Field
                      key={side.key}
                      id={`crop-${side.key}`}
                      label={`${side.label}, ${current}%`}
                    >
                      <input
                        id={`crop-${side.key}`}
                        type="range"
                        min={0}
                        max={40}
                        step={1}
                        value={current}
                        onChange={(event) =>
                          updateSide(side.key, Number(event.target.value))
                        }
                        disabled={processing}
                        className="range-ink w-full"
                      />
                    </Field>
                  );
                })}
              </div>

              {!areaValid ? (
                <div className="mt-4">
                  <Alert tone="warning" title={t("Area terlalu kecil", "Area too small")}>
                    {t(
                      "Sisakan minimal 10% lebar dan 10% tinggi halaman agar teks tetap terbaca.",
                      "Leave at least 10% width and 10% height so content stays readable.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Memangkas halaman", "Cropping pages")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Pangkas PDF", "Crop PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : !hasCrop ? (
                <WorkbenchNote>
                  {t(
                    "Geser minimal satu pengatur margin untuk memangkas halaman.",
                    "Adjust at least one margin slider to crop pages.",
                  )}
                </WorkbenchNote>
              ) : !areaValid ? (
                <WorkbenchNote>
                  {t(
                    "Kurangi margin di salah satu sisi terlebih dahulu.",
                    "Reduce one of the margins first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Area ${widthLeft}% x ${heightLeft}% diterapkan ke semua ${formatCount(total)} halaman.`,
                    `Area ${widthLeft}% x ${heightLeft}% applied to all ${formatCount(total)} pages.`,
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
            `${formatCount(total)} halaman / sisa ${widthLeft}% x ${heightLeft}%`,
            `${formatCount(total)} pages / kept ${widthLeft}% x ${heightLeft}%`,
          )}
          buttonLabel={t("Pangkas PDF", "Crop PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
