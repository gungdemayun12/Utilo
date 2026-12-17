import { RefreshCw, ShieldCheck } from "lucide-react";
import { useCallback, useMemo } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import {
  BatchResultCard,
  ResultCard,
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
import { Field, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName, uniqueFileName } from "../../lib/format/names";
import { createZip } from "../../lib/fs/zip";
import { downloadBlob } from "../../lib/fs/download";
import { resizeImageFile } from "../../lib/image/transform";
import type { OutputFormat } from "../../lib/image/encode";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits, LIMITS } from "../../lib/validation/limits";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";

type ConvertFormat = Extract<OutputFormat, "jpeg" | "png" | "webp">;

type ConvertResult = {
  results: ResultFile[];
  zip: Blob | null;
  zipName: string | null;
  totalBefore: number;
};

const FORMAT_OPTIONS: { value: ConvertFormat; label: string }[] = [
  { value: "jpeg", label: "JPG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WebP" },
];

const FORMAT_LABEL: Record<ConvertFormat, string> = {
  jpeg: "JPG",
  png: "PNG",
  webp: "WebP",
};

export function ConvertImagePage() {
  const { locale, t } = useLocale();
  const tool = getTool("convert-image", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<ConvertResult>();

  const [format, setFormat] = useStoredState<ConvertFormat>(
    "utilo:convert-image:format",
    "jpeg",
  );
  const [quality, setQuality] = useStoredState<number>(
    "utilo:convert-image:quality",
    0.9,
  );

  const files = picker.files;
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;
  const processing = job.isProcessing;
  const disabled = processing || files.length === 0 || overBatch;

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
    if (files.length === 0 || disabled) return;
    const batch = [...files];

    void job.run(async (signal, report) => {
      const results: ResultFile[] = [];
      const usedNames = new Set<string>();
      let before = 0;

      for (let index = 0; index < batch.length; index += 1) {
        const item = batch[index];
        before += item.size;

        const converted = await resizeImageFile(
          item.file,
          {
            format,
            quality,
            signal,
          },
          (event) =>
            report({
              value: ((index + event.value / 100) / batch.length) * 90,
              label: t(
                `File ${index + 1} dari ${batch.length}. ${event.label}`,
                `File ${index + 1} of ${batch.length}. ${event.label}`,
              ),
            }),
        );

        const proposal = sanitizeFileName(
          `${baseName(item.name)}.${converted.extension}`,
        );

        results.push({
          name: uniqueFileName(proposal, usedNames),
          blob: converted.blob,
          beforeBytes: item.size,
          afterBytes: converted.blob.size,
          note: `${formatCount(converted.width)} x ${formatCount(
            converted.height,
          )} px, ${FORMAT_LABEL[format]}`,
        });
      }

      report({ value: 92, label: t("Menyiapkan hasil...", "Preparing output...") });

      let zip: Blob | null = null;
      let zipName: string | null = null;

      if (results.length > 1) {
        zip = await createZip(
          results.map((item) => ({ name: item.name, blob: item.blob })),
          (event) =>
            report({ value: 92 + event.value * 0.07, label: event.label }),
        );
        const first = batch[0];
        zipName = sanitizeFileName(
          `${first ? baseName(first.name) : t("gambar", "images")}-${t("konversi", "converted")}.zip`,
        );
      }

      report({ value: 100, label: t("Menyiapkan hasil...", "Preparing output...") });

      return { results, zip, zipName, totalBefore: before };
    });
  }

  const summaryItems = [
    {
      label: t("Gambar", "Images"),
      value: t(`${formatCount(files.length)} file`, `${formatCount(files.length)} files`),
    },
    { label: "Total", value: formatBytes(total) },
    { label: "Format", value: FORMAT_LABEL[format] },
    {
      label: t("Kualitas", "Quality"),
      value: format === "png" ? t("Otomatis", "Auto") : `${Math.round(quality * 100)}%`,
    },
  ];

  const result = job.result;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                multiple
                icon="image"
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={files.length > 0}
                title={
                  files.length > 0
                    ? t("Tambah gambar lain", "Add more images")
                    : t("Tarik gambar ke sini", "Drop images here")
                }
                hint={t(
                  "JPG, PNG, atau WebP. Bisa satu file atau sekaligus.",
                  "JPG, PNG, or WebP. One file or a batch.",
                )}
                buttonLabel={
                  files.length > 0
                    ? t("Tambah file", "Add files")
                    : t("Pilih gambar", "Select images")
                }
              />

              {limits.mobile ? (
                <p className="num mt-3 text-[11px] text-paper-600">
                  {t(
                    `Maksimal ${LIMITS.imageMaxCount} gambar, 25 MB per gambar.`,
                    `Up to ${LIMITS.imageMaxCount} images, 25 MB per image.`,
                  )}
                </p>
              ) : null}

              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>

              {overBatch ? (
                <div className="mt-4">
                  <Alert
                    tone="warning"
                    title={t("Total gambar terlalu besar", "Total image size too large")}
                  >
                    {t(
                      `Total ${formatBytes(total)} melewati batas 200 MB sekali proses. Hapus beberapa gambar, lalu konversi dalam dua kelompok.`,
                      `Total ${formatBytes(total)} exceeds the 200 MB per-batch limit. Remove some images and convert in two batches.`,
                    )}
                  </Alert>
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="mt-5">
                  <FileList
                    files={files}
                    label={t("Gambar terpilih", "Selected images")}
                    onRemove={handleRemove}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <RefreshCw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Nama file asli dipertahankan, ekstensi menyesuaikan format keluaran.",
                    "Original file names are kept with updated extensions for the chosen format.",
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
                    "Metadata seperti lokasi dan model kamera terhapus saat gambar disimpan ulang. File asli tidak diubah.",
                    "Metadata like location and camera model is removed when re-saving. Original files are unchanged.",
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
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="convert-format"
                  label={t("Format keluaran", "Output format")}
                  value={format}
                  options={FORMAT_OPTIONS}
                  onChange={(value) => {
                    setFormat(value as ConvertFormat);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {format === "jpeg" ? (
                <div className="mt-3">
                  <Alert
                    tone="warning"
                    title={t(
                      "Latar transparan jadi putih",
                      "Transparent background becomes white",
                    )}
                  >
                    {t(
                      "JPG tidak mendukung transparansi. Pilih PNG atau WebP jika latar transparan harus tetap ada.",
                      "JPG does not support transparency. Choose PNG or WebP if transparency must be kept.",
                    )}
                  </Alert>
                </div>
              ) : null}

              {format === "png" ? (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {t(
                    "PNG tidak memakai pengaturan kualitas. Ukuran mengikuti dimensi asli gambar.",
                    "PNG does not use a quality setting. Size follows original image dimensions.",
                  )}
                </p>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Field
                id="convert-quality"
                label={t(
                  `Kualitas, ${Math.round(quality * 100)}%`,
                  `Quality, ${Math.round(quality * 100)}%`,
                )}
                hint={
                  format === "png"
                    ? t(
                        "PNG tidak memakai pengaturan kualitas.",
                        "PNG does not use a quality setting.",
                      )
                    : t(
                        "Angka lebih rendah menghasilkan file lebih kecil.",
                        "Lower values produce smaller files.",
                      )
                }
              >
                <input
                  id="convert-quality"
                  type="range"
                  min={0.4}
                  max={0.95}
                  step={0.05}
                  value={quality}
                  onChange={(event) => {
                    setQuality(Number(event.target.value));
                    invalidate();
                  }}
                  disabled={processing || format === "png"}
                  className="range-ink w-full"
                />
                <div className="num mt-1 flex justify-between text-[11px] text-paper-500">
                  <span>{locale === "en" ? "0.40" : "0,40"}</span>
                  <span>{locale === "en" ? "0.95" : "0,95"}</span>
                </div>
              </Field>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Mengonversi gambar", "Converting images")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Konversi gambar", "Convert images")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t("Pilih minimal satu gambar untuk mulai.", "Select at least one image to start.")}
                </WorkbenchNote>
              ) : overBatch ? (
                <WorkbenchNote>
                  {t(
                    "Total gambar melewati 200 MB. Kurangi jumlah file terlebih dahulu.",
                    "Total size exceeds 200 MB. Remove some images first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Dimensi gambar tidak diubah. Batch bisa diunduh sebagai ZIP.",
                    "Image dimensions stay unchanged. Batches can be downloaded as ZIP.",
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
                      "Gambar asli tetap ada dan bisa diproses ulang.",
                      "Original images are untouched and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            result.results.length === 1 && result.results[0] ? (
              <ResultCard
                result={result.results[0]}
                onAgain={job.reset}
                onClear={job.reset}
              />
            ) : (
              <BatchResultCard
                results={result.results}
                totalBefore={result.totalBefore}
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

      {files.length > 0 && !processing && !job.result ? (
        <StickyActionBar
          countLabel={`${formatCount(files.length)} ${t("gambar", "images")} / ${FORMAT_LABEL[format]}`}
          buttonLabel={t("Konversi gambar", "Convert images")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
