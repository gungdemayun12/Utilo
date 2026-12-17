import { Rotate3d, ShieldCheck } from "lucide-react";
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
import { downloadBlob } from "../../lib/fs/download";
import { createZip } from "../../lib/fs/zip";
import type { OutputFormat } from "../../lib/image/encode";
import { rotateImageFile, type ImageRotation } from "../../lib/image/transform";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";
import { getDeviceLimits, LIMITS } from "../../lib/validation/limits";

type FlipMode = "none" | "horizontal" | "vertical" | "both";

type RotateImageResult = {
  results: ResultFile[];
  zip: Blob | null;
  zipName: string | null;
  totalBefore: number;
};

export function RotateImagePage() {
  const { locale, t } = useLocale();
  const tool = getTool("rotate-image", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<RotateImageResult>();

  const formatOptions: { value: OutputFormat; label: string }[] = [
    { value: "original", label: t("Asli", "Original") },
    { value: "jpeg", label: "JPG" },
    { value: "png", label: "PNG" },
    { value: "webp", label: "WebP" },
  ];

  const rotationOptions = [
    { value: "0", label: t("0 derajat", "0 degrees") },
    { value: "90", label: t("90 kanan", "90 right") },
    { value: "180", label: t("180 balik", "180 flip") },
    { value: "270", label: t("270 kiri", "270 left") },
  ];

  const flipOptions: { value: FlipMode; label: string }[] = [
    { value: "none", label: t("Tidak dibalik", "Not flipped") },
    { value: "horizontal", label: t("Balik horizontal", "Flip horizontal") },
    { value: "vertical", label: t("Balik vertikal", "Flip vertical") },
    { value: "both", label: t("Keduanya", "Both") },
  ];

  const formatLabel: Record<OutputFormat, string> = {
    original: t("Ikut asli", "Keep original"),
    jpeg: "JPG",
    png: "PNG",
    webp: "WebP",
  };

  const rotationLabel: Record<ImageRotation, string> = {
    0: t("0 derajat", "0 degrees"),
    90: t("90 derajat kanan", "90 degrees right"),
    180: t("180 derajat", "180 degrees"),
    270: t("270 derajat kiri", "270 degrees left"),
  };

  const flipLabel: Record<FlipMode, string> = {
    none: t("Tidak dibalik", "Not flipped"),
    horizontal: t("Balik horizontal", "Flip horizontal"),
    vertical: t("Balik vertikal", "Flip vertical"),
    both: t("Balik horizontal dan vertikal", "Flip horizontal and vertical"),
  };

  const [rotationValue, setRotationValue] = useStoredState<string>(
    "utilo:rotate-image:rotation",
    "90",
  );
  const [flip, setFlip] = useStoredState<FlipMode>(
    "utilo:rotate-image:flip",
    "none",
  );
  const [format, setFormat] = useStoredState<OutputFormat>(
    "utilo:rotate-image:format",
    "original",
  );
  const [quality, setQuality] = useStoredState<number>(
    "utilo:rotate-image:quality",
    0.9,
  );

  const rotation = Number(rotationValue) as ImageRotation;
  const flipHorizontal = flip === "horizontal" || flip === "both";
  const flipVertical = flip === "vertical" || flip === "both";
  const hasTransform = rotation !== 0 || flip !== "none";

  const files = picker.files;
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;
  const processing = job.isProcessing;
  const disabled =
    processing || files.length === 0 || overBatch || !hasTransform;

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

        const rotated = await rotateImageFile(
          item.file,
          {
            rotation,
            flipHorizontal,
            flipVertical,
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
          `${baseName(item.name)}-${t("putar", "rotated")}.${rotated.extension}`,
        );

        const parts = [
          `${formatCount(rotated.width)} x ${formatCount(rotated.height)} px`,
        ];
        if (rotation !== 0) parts.push(rotationLabel[rotation]);
        if (flip !== "none") parts.push(flipLabel[flip].toLowerCase());

        results.push({
          name: uniqueFileName(proposal, usedNames),
          blob: rotated.blob,
          beforeBytes: item.size,
          afterBytes: rotated.blob.size,
          note: parts.join(", "),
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
          `${first ? baseName(first.name) : t("gambar", "images")}-${t("putar", "rotated")}.zip`,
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
    { label: t("Sudut", "Angle"), value: rotationLabel[rotation] },
    { label: t("Balik", "Flip"), value: flipLabel[flip] },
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
                  "JPG, PNG, atau WebP. Satu atau banyak gambar sekaligus.",
                  "JPG, PNG, or WebP. One image or a batch.",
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
                  <Rotate3d className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Putar foto miring ke arah tegak, atau balik horizontal dan vertikal.",
                    "Straighten tilted photos or flip them horizontally and vertically.",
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
                    "Orientasi kamera dibaca sebelum diputar, dan metadata EXIF tidak ikut disimpan ke file hasil.",
                    "Camera orientation is read before rotating, and EXIF metadata is not written to output files.",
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
                  name="image-rotation"
                  label={t("Sudut putar", "Rotation angle")}
                  value={rotationValue}
                  options={rotationOptions}
                  onChange={(value) => {
                    setRotationValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Balik gambar", "Flip image")}>
                  <RadioChips
                    name="image-flip"
                    label={t("Balik gambar", "Flip image")}
                    value={flip}
                    options={flipOptions}
                    onChange={(value) => {
                      setFlip(value as FlipMode);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format keluaran", "Output format")}>
                <RadioChips
                  name="rotate-image-format"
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
                id="rotate-image-quality"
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
                        "Dipakai saat menyimpan ulang gambar JPG atau WebP.",
                        "Used when re-saving JPG or WebP images.",
                      )
                }
              >
                <input
                  id="rotate-image-quality"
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
                  label={t("Memutar gambar", "Rotating images")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Putar gambar", "Rotate images")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih satu atau banyak gambar untuk mulai.",
                    "Select one or more images to start.",
                  )}
                </WorkbenchNote>
              ) : !hasTransform ? (
                <WorkbenchNote>
                  {t(
                    "Pilih sudut putar atau mode balik agar gambar berubah.",
                    "Choose a rotation angle or flip mode to change the images.",
                  )}
                </WorkbenchNote>
              ) : files.length > 1 ? (
                <WorkbenchNote>
                  {t(
                    `${formatCount(files.length)} gambar diputar dengan aturan yang sama, lalu dikemas menjadi ZIP.`,
                    `${formatCount(files.length)} images rotated with the same settings, then packaged as ZIP.`,
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Gambar diputar dan siap diunduh langsung.",
                    "The image is rotated and ready to download.",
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
                      "Gambar asli tetap ada dan tidak berubah.",
                      "Original images are untouched.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            result.results.length === 1 ? (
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
                    ? () => {
                        if (result.zip && result.zipName) {
                          downloadBlob(result.zip, result.zipName);
                        }
                      }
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
          countLabel={`${formatCount(files.length)} ${t("gambar", "images")} / ${rotationLabel[rotation]}`}
          buttonLabel={t("Putar gambar", "Rotate images")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
