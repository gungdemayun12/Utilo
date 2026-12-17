import { Frame, RotateCcw, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { Field, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { type OutputFormat } from "../../lib/image/encode";
import {
  cropImageFile,
  cropOutputSize,
  cropRatioValue,
  CROP_RATIOS,
  drawImageCrop,
  type CropRatioId,
  type PhotoCropSettings,
} from "../../lib/image/transform";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

const PREVIEW_WIDTH = 420;

export function CropImagePage() {
  const { locale, t } = useLocale();
  const build = useCallback((file: File) => buildImageSource(file), []);
  const tool = getTool("crop-image", locale);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const ratioOptions = CROP_RATIOS.map((preset) => ({
    value: preset.id,
    label: preset.id === "free" ? t("Bebas", "Free") : preset.label,
  }));

  const formatOptions: { value: OutputFormat; label: string }[] = [
    { value: "original", label: t("Asli", "Original") },
    { value: "jpeg", label: "JPG" },
    { value: "png", label: "PNG" },
    { value: "webp", label: "WebP" },
  ];

  const [ratioId, setRatioId] = useStoredState<CropRatioId>(
    "utilo:crop-image:ratio",
    "free",
  );
  const [format, setFormat] = useStoredState<OutputFormat>(
    "utilo:crop-image:format",
    "original",
  );
  const [quality, setQuality] = useStoredState<number>("utilo:crop-image:quality", 0.85);
  const [zoom, setZoom] = useStoredState<number>("utilo:crop-image:zoom", 1);
  const [offsetX, setOffsetX] = useStoredState<number>("utilo:crop-image:x", 50);
  const [offsetY, setOffsetY] = useStoredState<number>("utilo:crop-image:y", 50);

  const file = picker.files[0];
  const processing = job.isProcessing;
  const ratio = cropRatioValue(ratioId);
  const settings = useMemo<PhotoCropSettings>(
    () => ({ zoom, offsetX, offsetY }),
    [zoom, offsetX, offsetY],
  );

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [previewImage, setPreviewImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewImage(null);
      return;
    }

    let cancelled = false;
    const url = URL.createObjectURL(file.file);
    const image = new Image();

    image.onload = () => {
      if (!cancelled) setPreviewImage(image);
    };

    image.src = url;

    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !previewImage) return;
    drawImageCrop(
      canvas,
      previewImage,
      previewImage.naturalWidth,
      previewImage.naturalHeight,
      ratio,
      settings,
      PREVIEW_WIDTH,
    );
  }, [previewImage, ratio, settings]);

  const output = useMemo(() => {
    if (!file?.width || !file?.height) return null;
    return cropOutputSize(file.width, file.height, ratio, settings);
  }, [file, ratio, settings]);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function handleReset() {
    setZoom(1);
    setOffsetX(50);
    setOffsetY(50);
    invalidate();
  }

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleProcess() {
    if (!file) return;

    void job.run(async (signal, report) => {
      const result = await cropImageFile(
        file.file,
        { ratio, zoom, offsetX, offsetY, format, quality, signal },
        report,
      );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("pangkas", "cropped")}.${result.extension}`,
        ),
        blob: result.blob,
        beforeBytes: file.size,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
        ),
      } satisfies ResultFile;
    });
  }

  const ratioLabel = ratioId === "free" ? t("Bebas", "Free") : ratioId;

  const summaryItems = file
    ? [
        { label: t("Gambar", "Image"), value: file.name, title: file.name },
        { label: t("Ukuran file", "File size"), value: formatBytes(file.size) },
        {
          label: t("Sumber", "Source"),
          value: `${formatCount(file.width ?? 0)} x ${formatCount(file.height ?? 0)}`,
        },
        { label: t("Rasio", "Ratio"), value: ratioLabel },
        {
          label: t("Hasil", "Output"),
          value: output
            ? `${formatCount(output.width)} x ${formatCount(output.height)}`
            : "-",
        },
      ]
    : [
        { label: t("Gambar", "Image"), value: t("Belum ada", "None") },
        { label: t("Ukuran file", "File size"), value: "-" },
        { label: t("Sumber", "Source"), value: "-" },
        { label: t("Rasio", "Ratio"), value: ratioLabel },
        { label: t("Hasil", "Output"), value: "-" },
      ];

  const showQuality = format === "jpeg" || format === "webp";

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={Boolean(file)}
                icon="image"
                title={
                  file ? t("Ganti gambar", "Replace image") : t("Tarik gambar ke sini", "Drop an image here")
                }
                hint={
                  file
                    ? t(
                        "Pilih file lain untuk mengganti gambar.",
                        "Choose another file to replace the image.",
                      )
                    : t("JPG, PNG, atau WebP. Satu gambar per proses.", "JPG, PNG, or WebP. One image per job.")
                }
                buttonLabel={
                  file ? t("Ganti gambar", "Replace image") : t("Pilih gambar", "Select image")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>

              {file ? (
                <div className="mt-5">
                  <FileList
                    files={picker.files}
                    label={t("Gambar terpilih", "Selected image")}
                    onRemove={(id) => {
                      job.reset();
                      picker.removeFile(id);
                    }}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Frame className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Potong gambar ke rasio persegi, lanskap, potret, atau biarkan bebas.",
                    "Crop the image to square, landscape, portrait, or leave it free.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t("Pratinjau potongan", "Crop preview")}
                  </h3>
                  {output ? (
                    <span className="num text-[11px] text-paper-600">
                      {formatCount(output.width)} x {formatCount(output.height)} px
                    </span>
                  ) : null}
                </div>
                <div className="mx-auto mt-4 w-full max-w-[420px]">
                  <canvas
                    ref={canvasRef}
                    aria-label={t("Pratinjau pangkas gambar", "Cropped image preview")}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                  />
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {t(
                    "Atur rasio, zoom, dan posisi sampai potongan sesuai keinginan.",
                    "Adjust the ratio, zoom, and position until the crop looks right.",
                  )}
                </p>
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
                    "Potongan disimpan dalam ukuran aslinya, jadi detail tidak berkurang selama masih di dalam gambar.",
                    "The crop is saved at its original size, so detail is preserved as long as it stays inside the image.",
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
              <Fieldset legend={t("Rasio potongan", "Crop ratio")}>
                <RadioChips
                  name="crop-ratio"
                  label={t("Rasio potongan", "Crop ratio")}
                  value={ratioId}
                  options={ratioOptions}
                  onChange={(value) => {
                    setRatioId(value as CropRatioId);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
              <p className="mt-2 text-xs leading-relaxed text-paper-600">
                {ratioId === "free"
                  ? t(
                      "Rasio bebas mengikuti bentuk asli gambar, jadi tidak ada bagian yang terpotong.",
                      "Free ratio keeps the original shape, so nothing gets cut off.",
                    )
                  : t(
                      `Potongan dipaksa ke rasio ${ratioId}.`,
                      `The crop is locked to a ${ratioId} ratio.`,
                    )}
              </p>
            </AsideBlock>

            <AsideBlock>
              <Field
                id="crop-zoom"
                label={`Zoom, ${zoom.toFixed(2)}x`}
                hint={t(
                  "Perbesar jika bagian yang dipotong masih terlalu lebar.",
                  "Zoom in if the crop still shows too much.",
                )}
              >
                <input
                  id="crop-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(event) => {
                    setZoom(Number(event.target.value));
                    invalidate();
                  }}
                  disabled={processing}
                  className="range-ink w-full"
                />
              </Field>

              <div className="mt-4">
                <Field
                  id="crop-x"
                  label={t("Posisi horizontal", "Horizontal position")}
                  hint={t("0% ke kiri, 100% ke kanan.", "0% left, 100% right.")}
                >
                  <input
                    id="crop-x"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={offsetX}
                    onChange={(event) => {
                      setOffsetX(Number(event.target.value));
                      invalidate();
                    }}
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  id="crop-y"
                  label={t("Posisi vertikal", "Vertical position")}
                  hint={t("0% ke atas, 100% ke bawah.", "0% top, 100% bottom.")}
                >
                  <input
                    id="crop-y"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={offsetY}
                    onChange={(event) => {
                      setOffsetY(Number(event.target.value));
                      invalidate();
                    }}
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <Button
                variant="secondary"
                onClick={handleReset}
                disabled={processing}
                className="mt-3"
                icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                {t("Atur ulang", "Reset")}
              </Button>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format hasil", "Output format")}>
                <RadioChips
                  name="crop-format"
                  label={t("Format hasil", "Output format")}
                  value={format}
                  options={formatOptions}
                  onChange={(value) => {
                    setFormat(value as OutputFormat);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {showQuality ? (
                <div className="mt-4">
                  <Field
                    id="crop-quality"
                    label={t(
                      `Kualitas, ${Math.round(quality * 100)}%`,
                      `Quality, ${Math.round(quality * 100)}%`,
                    )}
                  >
                    <input
                      id="crop-quality"
                      type="range"
                      min={0.3}
                      max={0.95}
                      step={0.05}
                      value={quality}
                      onChange={(event) => {
                        setQuality(Number(event.target.value));
                        invalidate();
                      }}
                      disabled={processing}
                      className="range-ink w-full"
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {format === "png"
                    ? t(
                        "PNG menyimpan tanpa kompresi, cocok untuk gambar dengan garis tegas.",
                        "PNG saves without compression, good for images with crisp lines.",
                      )
                    : t(
                        "Format asli gambar dipakai apa adanya.",
                        "The original image format is kept as-is.",
                      )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Memangkas gambar", "Cropping image")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={!file}>
                  {t("Pangkas gambar", "Crop image")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu gambar untuk mulai.", "Select one image to start.")}
                </WorkbenchNote>
              ) : output ? (
                <WorkbenchNote>
                  {t(
                    `Hasil ${formatCount(output.width)} x ${formatCount(output.height)} px.`,
                    `Output ${formatCount(output.width)} x ${formatCount(output.height)} px.`,
                  )}
                </WorkbenchNote>
              ) : null}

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
                      "The original image is untouched and can be processed again.",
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
          countLabel={
            output
              ? `${ratioLabel} / ${formatCount(output.width)} x ${formatCount(output.height)} px`
              : ratioLabel
          }
          buttonLabel={t("Pangkas gambar", "Crop image")}
          onClick={handleProcess}
        />
      ) : null}
    </ToolPage>
  );
}
