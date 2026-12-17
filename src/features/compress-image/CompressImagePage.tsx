import { Images, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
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
import {
  Field,
  Fieldset,
  RadioChips,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { compressImage } from "../../lib/image/compress";
import type { OutputFormat } from "../../lib/image/encode";
import { createZip } from "../../lib/fs/zip";
import { downloadBlob } from "../../lib/fs/download";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits, LIMITS } from "../../lib/validation/limits";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";

type ImageBatchResult = {
  results: ResultFile[];
  zip: Blob | null;
  zipName: string | null;
  totalBefore: number;
};

function uniqueName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }

  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot) : "";
  let index = 2;
  let candidate = `${base}-${index}${extension}`;

  while (used.has(candidate)) {
    index += 1;
    candidate = `${base}-${index}${extension}`;
  }

  used.add(candidate);
  return candidate;
}

export function CompressImagePage() {
  const { locale, t } = useLocale();
  const tool = getTool("compress-image", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<ImageBatchResult>();

  const dimensionOptions = [
    { value: "original", label: t("Asli", "Original") },
    { value: "1920", label: "1920 px" },
    { value: "1280", label: "1280 px" },
    { value: "800", label: "800 px" },
    { value: "custom", label: t("Kustom", "Custom") },
  ];

  const formatOptions: { value: OutputFormat; label: string }[] = [
    { value: "original", label: t("Asli", "Original") },
    { value: "jpeg", label: "JPG" },
    { value: "png", label: "PNG" },
    { value: "webp", label: "WebP" },
  ];

  const formatLabel: Record<OutputFormat, string> = {
    original: t("Ikut asli", "Keep original"),
    jpeg: "JPG",
    png: "PNG",
    webp: "WebP",
  };

  const [targetValue, setTargetValue] = useStoredState<string>(
    "utilo:compress-image:target",
    "204800",
  );
  const [customTarget, setCustomTarget] = useStoredState<string>(
    "utilo:compress-image:custom-target",
    "",
  );
  const [maxDimensionValue, setMaxDimensionValue] = useStoredState<string>(
    "utilo:compress-image:dimension",
    "original",
  );
  const [customDimension, setCustomDimension] = useStoredState<string>(
    "utilo:compress-image:custom-dimension",
    "",
  );
  const [format, setFormat] = useStoredState<OutputFormat>(
    "utilo:compress-image:format",
    "original",
  );
  const [quality, setQuality] = useStoredState<number>(
    "utilo:compress-image:quality",
    0.8,
  );

  const files = picker.files;
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;
  const processing = job.isProcessing;

  const smallestInput =
    files.length > 0 ? Math.min(...files.map((item) => item.size)) : 0;

  const targetOptions = [
    { value: "none", label: t("Tanpa target", "No target") },
    {
      value: "51200",
      label: "50 KB",
      disabled: files.length > 0 && 51200 >= smallestInput,
    },
    {
      value: "102400",
      label: "100 KB",
      disabled: files.length > 0 && 102400 >= smallestInput,
    },
    {
      value: "204800",
      label: "200 KB",
      disabled: files.length > 0 && 204800 >= smallestInput,
    },
    {
      value: "512000",
      label: "500 KB",
      disabled: files.length > 0 && 512000 >= smallestInput,
    },
    { value: "custom", label: t("Kustom", "Custom") },
  ];

  // Auto-adjust preset if the uploaded file is smaller than the current preset target.
  useEffect(() => {
    if (files.length === 0) return;
    if (targetValue === "none" || targetValue === "custom") return;
    const numeric = Number(targetValue);
    if (!Number.isFinite(numeric) || numeric < smallestInput) return;

    const presetsDesc = [512000, 204800, 102400, 51200];
    const bestPreset = presetsDesc.find((bytes) => bytes < smallestInput);
    setTargetValue(bestPreset ? String(bestPreset) : "custom");
  }, [files.length, smallestInput, targetValue, setTargetValue]);

  const minCustomKb = files.length > 0 && smallestInput <= 10240 ? 1 : 10;
  const maxCustomKb =
    files.length > 0
      ? Math.max(minCustomKb, Math.floor((smallestInput - 1) / 1024))
      : 51200;

  const customKb = Number(customTarget);
  const customTargetValid =
    targetValue !== "custom" ||
    (customTarget.trim() !== "" &&
      Number.isFinite(customKb) &&
      customKb >= minCustomKb &&
      customKb <= 51200 &&
      (files.length === 0 || Math.round(customKb * 1024) < smallestInput));

  const targetBytes =
    targetValue === "none"
      ? undefined
      : targetValue === "custom"
        ? customTargetValid
          ? Math.round(customKb * 1024)
          : undefined
        : Number(targetValue);

  const targetExceedsInput =
    targetBytes !== undefined &&
    files.length > 0 &&
    targetBytes >= smallestInput;

  const customDimensionNumber = Number(customDimension);
  const customDimensionValid =
    maxDimensionValue !== "custom" ||
    (customDimension.trim() !== "" &&
      Number.isFinite(customDimensionNumber) &&
      customDimensionNumber >= 64 &&
      customDimensionNumber <= 8000);

  const maxDimension =
    maxDimensionValue === "original"
      ? undefined
      : maxDimensionValue === "custom"
        ? customDimensionValid
          ? Math.round(customDimensionNumber)
          : undefined
        : Number(maxDimensionValue);

  const settingsValid =
    customTargetValid && customDimensionValid && !targetExceedsInput;
  const disabled =
    processing || files.length === 0 || overBatch || !settingsValid;

  const qualityLocked = Boolean(targetBytes) || format === "png";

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

        const compressed = await compressImage(
          item.file,
          {
            targetBytes,
            maxDimension,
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
          `${baseName(item.name)}-utilo.${compressed.extension}`,
        );

        results.push({
          name: uniqueName(proposal, usedNames),
          blob: compressed.blob,
          beforeBytes: item.size,
          afterBytes: compressed.blob.size,
          targetBytes,
          targetMet: compressed.targetMet,
          note: compressed.usedOriginal
            ? t(
                `Gambar sudah cukup optimal. Utilo mempertahankan file asli (${formatBytes(
                  compressed.blob.size,
                )}) karena kompres tidak menghasilkan file yang lebih kecil.`,
                `This image is already optimal. Utilo kept the original file (${formatBytes(
                  compressed.blob.size,
                )}) because compression did not produce a smaller file.`,
              )
            : compressed.targetMet === false
              ? t(
                  `Target belum tercapai. Hasil terkecil ${formatBytes(
                    compressed.blob.size,
                  )}. Coba turunkan dimensi maksimum atau pilih target lebih besar.`,
                  `Target not reached. Smallest output is ${formatBytes(
                    compressed.blob.size,
                  )}. Try lowering max dimension or choosing a larger target.`,
                )
              : undefined,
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
          `${first ? baseName(first.name) : t("gambar", "images")}-${t("kompres", "compressed")}.zip`,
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
      label: "Target",
      value: targetBytes ? formatBytes(targetBytes) : t("Tanpa target", "No target"),
    },
    {
      label: t("Dimensi", "Dimension"),
      value: maxDimension ? `${formatCount(maxDimension)} px` : t("Asli", "Original"),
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
                      `Total ${formatBytes(total)} melewati batas 200 MB sekali proses. Hapus beberapa gambar, lalu kompres dalam dua kelompok.`,
                      `Total ${formatBytes(total)} exceeds the 200 MB per-batch limit. Remove some images and compress in two batches.`,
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
                  <Images className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Metadata seperti lokasi kamera dihapus saat gambar disimpan ulang.",
                    "Metadata such as camera location is stripped when re-saving images.",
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
                    "Gambar dibaca dan diubah menjadi file baru. File asli tetap utuh.",
                    "Images are decoded and saved as new files. Original files remain untouched.",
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
              <Fieldset legend={t("Ukuran target", "Target size")}>
                <RadioChips
                  name="image-target"
                  label={t("Ukuran target", "Target size")}
                  value={targetValue}
                  options={targetOptions}
                  onChange={(value) => {
                    setTargetValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
                {targetValue === "custom" ? (
                  <div className="mt-3">
                    <Field
                      id="image-custom-target"
                      label={t("Target kustom dalam KB", "Custom target in KB")}
                      hint={
                        files.length > 0
                          ? t(
                              `Antara ${formatCount(minCustomKb)} KB dan ${formatCount(maxCustomKb)} KB (di bawah file terkecil ${formatBytes(smallestInput)}).`,
                              `Between ${formatCount(minCustomKb)} KB and ${formatCount(maxCustomKb)} KB (below smallest file ${formatBytes(smallestInput)}).`,
                            )
                          : t(
                              "Antara 10 KB dan 51.200 KB.",
                              "Between 10 KB and 51,200 KB.",
                            )
                      }
                      error={
                        customTarget.trim() !== "" && !customTargetValid
                          ? files.length > 0 && Number.isFinite(customKb) && Math.round(customKb * 1024) >= smallestInput
                            ? t(
                                `Target harus di bawah ukuran file asli (${formatBytes(smallestInput)}).`,
                                `Target must be smaller than the original file size (${formatBytes(smallestInput)}).`,
                              )
                            : t(
                                `Masukkan angka ${formatCount(minCustomKb)} sampai ${formatCount(maxCustomKb)}.`,
                                `Enter a number from ${formatCount(minCustomKb)} to ${formatCount(maxCustomKb)}.`,
                              )
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-2">
                        <TextInput
                          id="image-custom-target"
                          type="number"
                          inputMode="numeric"
                          min={minCustomKb}
                          max={maxCustomKb}
                          step={10}
                          value={customTarget}
                          onChange={(event) => {
                            setCustomTarget(event.target.value);
                            invalidate();
                          }}
                          placeholder={String(Math.min(100, maxCustomKb))}
                          disabled={processing}
                          aria-invalid={!customTargetValid}
                        />
                        <span className="num text-sm text-paper-600">KB</span>
                      </div>
                    </Field>
                  </div>
                ) : null}
              </Fieldset>

              {targetExceedsInput ? (
                <div className="mt-3">
                  <Alert
                    tone="warning"
                    title={t("Target lebih besar dari file", "Target larger than file")}
                  >
                    {t(
                      `Target ${formatBytes(targetBytes ?? 0)} tidak lebih kecil dari file (${formatBytes(smallestInput)}). Tool kompres hanya bisa mengecilkan ukuran, jadi target harus di bawah ukuran file asli.`,
                      `Target ${formatBytes(targetBytes ?? 0)} is not smaller than the file (${formatBytes(smallestInput)}). A compression tool can only reduce size, so the target must be below the original file size.`,
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Dimensi maksimum", "Maximum dimension")}>
                <RadioChips
                  name="image-dimension"
                  label={t("Dimensi maksimum", "Maximum dimension")}
                  value={maxDimensionValue}
                  options={dimensionOptions}
                  onChange={(value) => {
                    setMaxDimensionValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
                {maxDimensionValue === "custom" ? (
                  <div className="mt-3">
                    <Field
                      id="image-custom-dimension"
                      label={t("Dimensi kustom dalam piksel", "Custom dimension in pixels")}
                      hint={t(
                        "Antara 64 px dan 8.000 px. Sisi terpanjang mengikuti angka ini.",
                        "Between 64 px and 8,000 px. The longest side scales to this limit.",
                      )}
                      error={
                        customDimension.trim() !== "" && !customDimensionValid
                          ? t(
                              "Masukkan angka 64 sampai 8.000.",
                              "Enter a number from 64 to 8,000.",
                            )
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-2">
                        <TextInput
                          id="image-custom-dimension"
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
                          aria-invalid={!customDimensionValid}
                        />
                        <span className="num text-sm text-paper-600">px</span>
                      </div>
                    </Field>
                  </div>
                ) : null}
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="image-format"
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

              {format === "png" ? (
                <p className="mt-3 text-xs leading-relaxed text-paper-600">
                  {t(
                    "PNG tidak memakai pengaturan kualitas. Ukuran turun terutama lewat dimensi.",
                    "PNG does not use a quality slider. Size decreases mainly via dimensions.",
                  )}
                </p>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Field
                id="image-quality"
                label={t(
                  `Kualitas, ${Math.round(quality * 100)}%`,
                  `Quality, ${Math.round(quality * 100)}%`,
                )}
                hint={
                  targetBytes
                    ? t(
                        "Target ukuran aktif. Utilo mengatur kualitas dan dimensi otomatis sampai mendekati target.",
                        "Target size active. Utilo adjusts quality and dimensions automatically to approach the target.",
                      )
                    : t(
                        "Dipakai saat tanpa target. Angka lebih rendah menghasilkan file lebih kecil.",
                        "Used when no target is set. Lower values produce smaller files.",
                      )
                }
              >
                <input
                  id="image-quality"
                  type="range"
                  min={0.3}
                  max={0.95}
                  step={0.05}
                  value={quality}
                  onChange={(event) => {
                    setQuality(Number(event.target.value));
                    invalidate();
                  }}
                  disabled={processing || qualityLocked}
                  className="range-ink w-full"
                />
                <div className="num mt-1 flex justify-between text-[11px] text-paper-500">
                  <span>{locale === "en" ? "0.30" : "0,30"}</span>
                  <span>{locale === "en" ? "0.95" : "0,95"}</span>
                </div>
              </Field>

              {format === "original" ? (
                <p className="mt-2 text-[11px] leading-relaxed text-paper-600">
                  {t(
                    "Format asli PNG tetap memakai pengaturan PNG, jadi kualitas tidak berpengaruh pada file PNG.",
                    "Original PNG files keep PNG encoding, so the quality slider does not affect PNGs.",
                  )}
                </p>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Kompres gambar", "Compressing images")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Kompres gambar", "Compress images")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t("Pilih minimal satu gambar untuk mulai.", "Select at least one image to start.")}
                </WorkbenchNote>
              ) : targetExceedsInput ? (
                <WorkbenchNote>
                  {t(
                    "Target harus lebih kecil dari ukuran file asli. Pilih target di bawah ukuran file.",
                    "The target must be smaller than the original file size. Pick a target below the file size.",
                  )}
                </WorkbenchNote>
              ) : !settingsValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki target atau dimensi kustom terlebih dahulu.",
                    "Fix the custom target or dimension first.",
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
                    "File asli tidak diubah. Batch bisa diunduh sebagai ZIP.",
                    "Original files are unchanged. Batches can be downloaded as ZIP.",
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
          countLabel={`${formatCount(files.length)} ${t("gambar", "images")} / ${formatBytes(total)}`}
          buttonLabel={t("Kompres gambar", "Compress images")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
