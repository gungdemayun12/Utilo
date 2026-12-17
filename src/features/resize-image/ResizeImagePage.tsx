import { Scaling, ShieldCheck } from "lucide-react";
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
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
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

type ResizeResult = {
  results: ResultFile[];
  zip: Blob | null;
  zipName: string | null;
  totalBefore: number;
};

export function ResizeImagePage() {
  const { locale, t } = useLocale();
  const tool = getTool("resize-image", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<ResizeResult>();

  const formatOptions: { value: OutputFormat; label: string }[] = [
    { value: "original", label: t("Asli", "Original") },
    { value: "jpeg", label: "JPG" },
    { value: "png", label: "PNG" },
    { value: "webp", label: "WebP" },
  ];

  const dimensionOptions = [
    { value: "2560", label: "2560 px" },
    { value: "1920", label: "1920 px" },
    { value: "1280", label: "1280 px" },
    { value: "800", label: "800 px" },
    { value: "640", label: "640 px" },
    { value: "custom", label: t("Kustom", "Custom") },
  ];

  const formatLabel: Record<OutputFormat, string> = {
    original: t("Ikut asli", "Keep original"),
    jpeg: "JPG",
    png: "PNG",
    webp: "WebP",
  };

  const [dimensionValue, setDimensionValue] = useStoredState<string>(
    "utilo:resize-image:dimension",
    "1280",
  );
  const [customDimension, setCustomDimension] = useStoredState<string>(
    "utilo:resize-image:custom",
    "",
  );
  const [format, setFormat] = useStoredState<OutputFormat>(
    "utilo:resize-image:format",
    "original",
  );
  const [quality, setQuality] = useStoredState<number>(
    "utilo:resize-image:quality",
    0.9,
  );

  const files = picker.files;
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;
  const processing = job.isProcessing;

  const customNumber = Number(customDimension);
  const customValid =
    dimensionValue !== "custom" ||
    (customDimension.trim() !== "" &&
      Number.isFinite(customNumber) &&
      customNumber >= 64 &&
      customNumber <= 8000);

  const target = customValid
    ? dimensionValue === "custom"
      ? Math.round(customNumber)
      : Number(dimensionValue)
    : 0;

  const disabled =
    processing || files.length === 0 || overBatch || !customValid;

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

        const resized = await resizeImageFile(
          item.file,
          {
            maxDimension: target,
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
          `${baseName(item.name)}-${resized.width}px.${resized.extension}`,
        );

        results.push({
          name: uniqueFileName(proposal, usedNames),
          blob: resized.blob,
          beforeBytes: item.size,
          afterBytes: resized.blob.size,
          note: `${formatCount(resized.width)} x ${formatCount(
            resized.height,
          )} px`,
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
          `${first ? baseName(first.name) : t("gambar", "images")}-${t("ukuran", "resized")}.zip`,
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
    {
      label: t("Sisi terpanjang", "Longest side"),
      value: target ? `${formatCount(target)} px` : "-",
    },
    { label: "Format", value: formatLabel[format] },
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
                  "JPG, PNG, atau WebP. Rasio gambar selalu dipertahankan.",
                  "JPG, PNG, or WebP. Image aspect ratio is always preserved.",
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
                      `Total ${formatBytes(total)} melewati batas 200 MB sekali proses. Hapus beberapa gambar, lalu proses dalam dua kelompok.`,
                      `Total ${formatBytes(total)} exceeds the 200 MB per-batch limit. Remove some images and process in two batches.`,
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
                  <Scaling className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Sisi terpanjang menyesuaikan target, sisi lain dihitung proporsional.",
                    "The longest side matches the target and the other side scales proportionally.",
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
                    "Gambar yang lebih kecil dari target tidak diperbesar. Detail yang tidak ada di sumber tidak bisa ditambahkan.",
                    "Images smaller than the target are not upscaled. Detail missing from the source cannot be added back.",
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
              <Fieldset legend={t("Sisi terpanjang", "Longest side")}>
                <RadioChips
                  name="resize-dimension"
                  label={t("Sisi terpanjang", "Longest side")}
                  value={dimensionValue}
                  options={dimensionOptions}
                  onChange={(value) => {
                    setDimensionValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {dimensionValue === "custom" ? (
                <div className="mt-3">
                  <Field
                    id="resize-custom"
                    label={t(
                      "Ukuran kustom dalam piksel",
                      "Custom size in pixels",
                    )}
                    hint={t("Antara 64 px dan 8.000 px.", "Between 64 px and 8,000 px.")}
                    error={
                      customDimension.trim() !== "" && !customValid
                        ? t(
                            "Masukkan angka 64 sampai 8.000.",
                            "Enter a number from 64 to 8,000.",
                          )
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2">
                      <TextInput
                        id="resize-custom"
                        type="number"
                        inputMode="numeric"
                        min={64}
                        max={8000}
                        step={10}
                        value={customDimension}
                        onChange={(event) => {
                          setCustomDimension(event.target.value);
                          invalidate();
                        }}
                        placeholder="1280"
                        disabled={processing}
                        aria-invalid={!customValid}
                      />
                      <span className="num text-sm text-paper-600">px</span>
                    </div>
                  </Field>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="resize-format"
                  label={t("Format keluaran", "Output format")}
                  value={format}
                  options={formatOptions}
                  onChange={(value) => {
                    setFormat(value as OutputFormat);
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
            </AsideBlock>

            <AsideBlock>
              <Field
                id="resize-quality"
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
                        "Dipakai saat menyimpan ulang gambar.",
                        "Used when re-saving images.",
                      )
                }
              >
                <input
                  id="resize-quality"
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
                  label={t("Mengubah ukuran", "Resizing images")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Ubah ukuran", "Resize images")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu gambar untuk mulai.",
                    "Select at least one image to start.",
                  )}
                </WorkbenchNote>
              ) : !customValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki ukuran kustom terlebih dahulu.",
                    "Fix the custom size first.",
                  )}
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
                    `Gambar yang lebih kecil dari ${formatCount(target)} px dibiarkan pada ukuran aslinya.`,
                    `Images smaller than ${formatCount(target)} px keep their original size.`,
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
          countLabel={`${formatCount(files.length)} ${t("gambar", "images")} / ${formatCount(target)} px`}
          buttonLabel={t("Ubah ukuran", "Resize images")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
