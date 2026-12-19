import { Info, ScanFace } from "lucide-react";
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
import {
  createPhotoFile,
  drawPhotoCrop,
  PHOTO_PRESETS,
  photoPixelSize,
  type PhotoCropSettings,
  type PhotoPresetId,
} from "../../lib/image/transform";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

export function PasPhotoPage() {
  const { locale, t } = useLocale();
  const tool = getTool("pas-photo", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const presetOptions = PHOTO_PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.label,
  }));

  const [presetId, setPresetId] = useStoredState<PhotoPresetId>(
    "utilo:pas-photo:preset",
    "3x4",
  );
  const [zoom, setZoom] = useStoredState<number>("utilo:pas-photo:zoom", 1);
  const [offsetX, setOffsetX] = useStoredState<number>(
    "utilo:pas-photo:x",
    50,
  );
  const [offsetY, setOffsetY] = useStoredState<number>(
    "utilo:pas-photo:y",
    50,
  );

  const file = picker.files[0];
  const processing = job.isProcessing;
  const preset = PHOTO_PRESETS.find((item) => item.id === presetId) ?? PHOTO_PRESETS[1];
  const pixels = photoPixelSize(preset);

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

    const settings: PhotoCropSettings = { zoom, offsetX, offsetY };
    drawPhotoCrop(
      canvas,
      previewImage,
      previewImage.naturalWidth,
      previewImage.naturalHeight,
      preset,
      settings,
      300,
    );
  }, [previewImage, preset, zoom, offsetX, offsetY]);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function handleResetPosition() {
    setZoom(1);
    setOffsetX(50);
    setOffsetY(50);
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
    if (!file) return;

    void job.run(async (signal, report) => {
      const settings: PhotoCropSettings = { zoom, offsetX, offsetY };
      const result = await createPhotoFile(
        file.file,
        preset,
        settings,
        report,
        signal,
      );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("pasfoto", "idphoto")}-${preset.id}.jpg`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${preset.label}, ${formatCount(result.width)} x ${formatCount(
            result.height,
          )} px pada 300 DPI.`,
          `${preset.label}, ${formatCount(result.width)} x ${formatCount(
            result.height,
          )} px at 300 DPI.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: t("Foto", "Photo"), value: file.name, title: file.name },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        { label: t("Cetak", "Print size"), value: preset.label },
        {
          label: t("Piksel", "Pixels"),
          value: `${formatCount(pixels.width)} x ${formatCount(pixels.height)}`,
        },
        { label: t("Resolusi", "Resolution"), value: "300 DPI" },
      ]
    : [
        { label: t("Foto", "Photo"), value: t("Belum ada", "None") },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Cetak", "Print size"), value: preset.label },
        {
          label: t("Piksel", "Pixels"),
          value: `${formatCount(pixels.width)} x ${formatCount(pixels.height)}`,
        },
        { label: t("Resolusi", "Resolution"), value: "300 DPI" },
      ];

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
                  file
                    ? t("Ganti foto", "Replace photo")
                    : t("Tarik foto ke sini", "Drop a photo here")
                }
                hint={
                  file
                    ? t(
                        "Pilih file lain untuk mengganti foto yang sedang dipakai.",
                        "Choose another file to replace the current photo.",
                      )
                    : t(
                        "Gunakan foto dengan wajah yang jelas dan latar polos.",
                        "Use a photo with a clear face and a plain background.",
                      )
                }
                buttonLabel={
                  file ? t("Ganti foto", "Replace photo") : t("Pilih foto", "Select photo")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>

              {file ? (
                <div className="mt-5">
                  <FileList
                    files={picker.files}
                    label={t("Foto terpilih", "Selected photo")}
                    onRemove={handleRemove}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <ScanFace className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Satu foto per proses. Hasil disimpan sebagai JPG 300 DPI.",
                    "One photo per job. Output is saved as a 300 DPI JPG.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t(`Pratinjau ${preset.label}`, `${preset.label} preview`)}
                  </h3>
                  <span className="num text-[11px] text-paper-600">
                    {formatCount(pixels.width)} x {formatCount(pixels.height)} px
                  </span>
                </div>
                <div className="mx-auto mt-4 w-full max-w-[240px]">
                  <canvas
                    ref={canvasRef}
                    aria-label={`${t("Pratinjau pas foto", "ID photo preview")} ${preset.label}`}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                  />
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {t(
                    "Geser posisi dan atur zoom sampai wajah berada di tengah.",
                    "Drag the position and adjust zoom until the face is centered.",
                  )}
                </p>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Foto asli tidak diubah. Hasil diunduh sesuai ukuran, latar, dan format yang dipilih.",
                    "The original photo is untouched. The result downloads in the chosen size, background, and format.",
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
              <Fieldset legend={t("Ukuran pas foto", "ID photo size")}>
                <RadioChips
                  name="photo-preset"
                  label={t("Ukuran pas foto", "ID photo size")}
                  value={preset.id}
                  options={presetOptions}
                  onChange={(value) => {
                    setPresetId(value as PhotoPresetId);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
              <p className="mt-2 text-xs leading-relaxed text-paper-600">
                {t(
                  "Ukuran resmi 2x3, 3x4, dan 4x6 cm. Semua hasil disimpan pada 300 DPI agar siap cetak.",
                  "Official sizes 2x3, 3x4, and 4x6 cm. Every output is saved at 300 DPI for printing.",
                )}
              </p>
            </AsideBlock>

            <AsideBlock>
              <Field
                id="photo-zoom"
                label={`Zoom, ${zoom.toFixed(2)}x`}
                hint={t(
                  "Perbesar jika wajah terlihat terlalu kecil.",
                  "Zoom in if the face looks too small.",
                )}
              >
                <input
                  id="photo-zoom"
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
            </AsideBlock>

            <AsideBlock>
              <Field
                id="photo-x"
                label={t("Posisi horizontal", "Horizontal position")}
                hint={t("0% ke kiri, 100% ke kanan.", "0% left, 100% right.")}
              >
                <input
                  id="photo-x"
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

              <div className="mt-4">
                <Field
                  id="photo-y"
                  label={t("Posisi vertikal", "Vertical position")}
                  hint={t("0% ke atas, 100% ke bawah.", "0% top, 100% bottom.")}
                >
                  <input
                    id="photo-y"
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
                onClick={handleResetPosition}
                disabled={processing}
                className="mt-3"
              >
                {t("Atur ulang posisi", "Reset position")}
              </Button>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membuat pas foto", "Creating ID photo")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={!file}>
                  {t("Buat pas foto", "Create ID photo")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu foto untuk mulai.", "Select one photo to start.")}
                </WorkbenchNote>
              ) : processing ? null : limits.mobile ? (
                <WorkbenchNote>
                  {t(
                    `Batas foto: 25 MB. Hasil berukuran ${formatCount(pixels.width)} x ${formatCount(pixels.height)} px.`,
                    `Photo limit: 25 MB. Output is ${formatCount(pixels.width)} x ${formatCount(pixels.height)} px.`,
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Hasil siap dicetak pada ${preset.label}. Periksa ulang ketentuan instansi tujuan.`,
                    `Output is ready to print at ${preset.label}. Double-check the requirements of the issuing office.`,
                  )}
                </WorkbenchNote>
              )}

              {job.error ? (
                <div className="mt-4">
                  <ErrorAlerts errors={[job.error]} onDismiss={job.reset} />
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
          countLabel={`${preset.label} / 300 DPI`}
          buttonLabel={t("Buat pas foto", "Create ID photo")}
          onClick={handleProcess}
        />
      ) : null}
    </ToolPage>
  );
}
