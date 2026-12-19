import { Frame, Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckField } from "../../components/creative/CheckField";
import { ColorControl } from "../../components/creative/ColorControl";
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
import {
  Field,
  Fieldset,
  RadioChips,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFileImage } from "../../hooks/useFileImages";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import {
  baseName,
  sanitizeFileName,
} from "../../lib/format/names";
import { detectFrameSlot, drawTwibbonCanvas, renderTwibbon, TWIBBON_FRAMES, TWIBBON_MAX_SIZE, TWIBBON_MIN_SIZE, TWIBBON_SIZE_PRESETS, twibbonOutputSize, type TwibbonFrameFit, type TwibbonFrameSlot, type TwibbonImageFormat, type TwibbonSettings, type TwibbonSizeId } from "../../lib/image/twibbon";
import type { ResultFile } from "../../lib/types";
import { buildImageSource } from "../../lib/files/source";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

const STORAGE_KEY = "utilo:twibbon:settings";

const DEFAULT_SETTINGS: TwibbonSettings = {
  sizeId: "square",
  customWidth: 1080,
  customHeight: 1080,
  frameId: "classic",
  frameColor: "#FFFFFF",
  frameOpacity: 1,
  frameFit: "contain",
  frameScale: 1,
  autoSlot: true,
  photoFit: "cover",
  zoom: 1,
  offsetX: 50,
  offsetY: 50,
  rotation: 0,
  background: "#FFFFFF",
  transparentBg: false,
  format: "png",
  quality: 0.9,
};

const CHECKER_STYLE = {
  backgroundImage:
    "repeating-conic-gradient(#e7e1d5 0% 25%, #fbf9f4 0% 50%)",
  backgroundSize: "20px 20px",
};

export function TwibbonPage() {
  const { locale, t } = useLocale();
  const tool = getTool("twibbon-maker", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const framePicker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [stored, setStored] = useStoredState<Partial<TwibbonSettings>>(
    STORAGE_KEY,
    DEFAULT_SETTINGS,
  );
  const settings = useMemo<TwibbonSettings>(
    () => ({ ...DEFAULT_SETTINGS, ...stored }),
    [stored],
  );

  const photoFile = picker.files[0] ?? null;
  const frameFile = framePicker.files[0] ?? null;
  const photoImage = useFileImage(photoFile?.file ?? null);
  const frameImage = useFileImage(frameFile?.file ?? null);
  const hasCustomFrame = Boolean(frameFile);
  const processing = job.isProcessing;
  const [frameSlot, setFrameSlot] = useState<TwibbonFrameSlot | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!frameImage) {
      setFrameSlot(null);
      return;
    }
    setFrameSlot(
      detectFrameSlot(
        frameImage,
        frameImage.naturalWidth,
        frameImage.naturalHeight,
      ),
    );
  }, [frameImage]);

  const hasFrameSlot = Boolean(hasCustomFrame && frameSlot);
  const autoSlotActive = Boolean(hasFrameSlot && settings.autoSlot);
  const zoomValue = autoSlotActive ? Math.max(1, settings.zoom) : settings.zoom;

  const output = twibbonOutputSize(settings);
  const cssScale = Math.min(440 / output.width, 560 / output.height);
  const cssWidth = Math.max(1, Math.round(output.width * cssScale));

  const customSizeValid =
    settings.sizeId !== "custom" ||
    (Number.isFinite(settings.customWidth) &&
      Number.isFinite(settings.customHeight) &&
      settings.customWidth >= TWIBBON_MIN_SIZE &&
      settings.customWidth <= TWIBBON_MAX_SIZE &&
      settings.customHeight >= TWIBBON_MIN_SIZE &&
      settings.customHeight <= TWIBBON_MAX_SIZE);
  const customSizeError = customSizeValid
    ? undefined
    : t(
        `Lebar dan tinggi harus ${TWIBBON_MIN_SIZE}–${TWIBBON_MAX_SIZE} px.`,
        `Width and height must be ${TWIBBON_MIN_SIZE}–${TWIBBON_MAX_SIZE} px.`,
      );

  const effectiveFormat: TwibbonImageFormat = settings.transparentBg
    ? "png"
    : settings.format;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function update(patch: Partial<TwibbonSettings>) {
    invalidate();
    setStored({ ...settings, ...patch });
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !photoImage) return;
    const width = output.width;
    const height = output.height;
    const dpr =
      typeof window !== "undefined"
        ? Math.min(2, window.devicePixelRatio || 1)
        : 1;
    const scale = Math.min(440 / width, 560 / height) * dpr;
    const pixelW = Math.max(1, Math.round(width * scale));
    const pixelH = Math.max(1, Math.round(height * scale));
    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(pixelW / width, 0, 0, pixelH / height, 0, 0);
    drawTwibbonCanvas(ctx, {
      width,
      height,
      photo: photoImage,
      photoWidth: photoImage.naturalWidth,
      photoHeight: photoImage.naturalHeight,
      frame: frameImage,
      frameWidth: frameImage?.naturalWidth ?? 0,
      frameHeight: frameImage?.naturalHeight ?? 0,
      frameSlot,
      settings,
    });
  }, [photoImage, frameImage, frameSlot, settings, output.width, output.height]);

  async function handleAddPhoto(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  async function handleAddFrame(incoming: File[]) {
    job.reset();
    await framePicker.addFiles(incoming);
  }

  function handleProcess() {
    if (!photoFile || processing || !customSizeValid) return;
    const photo = photoFile;
    const frame = frameFile;
    const current = settings;

    void job.run(async (signal, report) => {
      const result = await renderTwibbon(
        photo.file,
        frame?.file ?? null,
        current,
        signal,
        report,
      );
      return {
        name: sanitizeFileName(
          `${baseName(photo.name)}-twibbon.${result.extension}`,
        ),
        blob: result.blob,
        beforeBytes: photo.size + (frame?.size ?? 0),
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
        ),
      } satisfies ResultFile;
    });
  }

  const sizeOptions = TWIBBON_SIZE_PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.id === "custom" ? t("Kustom", "Custom") : preset.label,
  }));

  const frameOptions = TWIBBON_FRAMES.map((frame) => ({
    value: frame.id,
    label: t(frame.label, frame.labelEn),
  }));

  const frameFitOptions: { value: TwibbonFrameFit; label: string }[] = [
    { value: "contain", label: t("Muat", "Contain") },
    { value: "cover", label: t("Isi", "Cover") },
    { value: "stretch", label: t("Regang", "Stretch") },
  ];

  const photoFitOptions = [
    { value: "cover", label: t("Isi penuh", "Cover") },
    { value: "contain", label: t("Muat utuh", "Contain") },
  ];

  const builtInFrame = TWIBBON_FRAMES.find(
    (frame) => frame.id === settings.frameId,
  );
  const frameSummary = frameFile
    ? frameFile.name
    : builtInFrame && builtInFrame.id !== "none"
      ? t(builtInFrame.label, builtInFrame.labelEn)
      : t("Tanpa bingkai", "No frame");

  const summaryItems = [
    {
      label: t("Foto", "Photo"),
      value: photoFile ? photoFile.name : t("Belum ada", "None"),
      title: photoFile?.name,
    },
    {
      label: t("Bingkai", "Frame"),
      value: frameSummary,
      title: frameSummary,
    },
    {
      label: t("Ukuran", "Size"),
      value: `${formatCount(output.width)} x ${formatCount(output.height)}`,
    },
    {
      label: t("Format", "Format"),
      value: effectiveFormat.toUpperCase(),
    },
    ...(hasCustomFrame
      ? [
          {
            label: t("Slot bingkai", "Frame slot"),
            value: hasFrameSlot
              ? settings.autoSlot
                ? t("Otomatis", "Auto")
                : t("Manual", "Manual")
              : t("Manual", "Manual"),
          },
        ]
      : []),
    {
      label: t("Latar", "Background"),
      value: settings.transparentBg
        ? t("Transparan", "Transparent")
        : settings.background.toUpperCase(),
    },
  ];

  const disabled = processing || !photoFile || !customSizeValid;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                onFiles={(incoming) => void handleAddPhoto(incoming)}
                disabled={processing}
                compact={Boolean(photoFile)}
                icon="image"
                title={
                  photoFile
                    ? t("Ganti foto", "Replace photo")
                    : t("Tarik foto ke sini", "Drop your photo here")
                }
                hint={
                  photoFile
                    ? t(
                        "Pilih file lain untuk mengganti foto.",
                        "Choose another file to replace the photo.",
                      )
                    : t(
                        "JPG, PNG, atau WebP. Satu foto per twibbon.",
                        "JPG, PNG, or WebP. One photo per twibbon.",
                      )
                }
                buttonLabel={
                  photoFile
                    ? t("Ganti foto", "Replace photo")
                    : t("Pilih foto", "Select photo")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={picker.errors}
                  onDismiss={picker.clearErrors}
                />
              </div>

              {photoFile ? (
                <div className="mt-5">
                  <FileList
                    files={picker.files}
                    label={t("Foto terpilih", "Selected photo")}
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
                    "Pakai bingkai bawaan atau unggah bingkai PNG transparan milikmu.",
                    "Use a built-in frame or upload your own transparent PNG frame.",
                  )}
                </p>
              )}

              <div className="mt-5 border-t border-paper-200 pt-5">
                <Dropzone
                  accept={IMAGE_ACCEPT}
                  onFiles={(incoming) => void handleAddFrame(incoming)}
                  disabled={processing}
                  compact={Boolean(frameFile)}
                  icon="image"
                  title={
                    frameFile
                      ? t("Ganti bingkai kustom", "Replace custom frame")
                      : t(
                          "Tambah bingkai PNG (opsional)",
                          "Add a PNG frame (optional)",
                        )
                  }
                  hint={
                    frameFile
                      ? t(
                          "File bingkai kustom dipakai di atas foto.",
                          "The custom frame file is drawn over the photo.",
                        )
                      : t(
                          "PNG transparan paling rapi. Tanpa file, bingkai bawaan dipakai.",
                          "A transparent PNG works best. Without a file, built-in frames are used.",
                        )
                  }
                  buttonLabel={
                    frameFile
                      ? t("Ganti bingkai", "Replace frame")
                      : t("Pilih bingkai", "Select frame")
                  }
                />
                <div className="mt-4 space-y-2">
                  <ErrorAlerts
                    errors={framePicker.errors}
                    onDismiss={framePicker.clearErrors}
                  />
                </div>
                {frameFile ? (
                  <div className="mt-4">
                    <FileList
                      files={framePicker.files}
                      label={t("Bingkai kustom", "Custom frame")}
                      onRemove={(id) => {
                        job.reset();
                        framePicker.removeFile(id);
                      }}
                      disabled={processing}
                    />
                  </div>
                ) : null}
              </div>
            </div>

            {photoFile ? (
              <div
                data-workbench-preview
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t("Pratinjau twibbon", "Twibbon preview")}
                  </h3>
                  <span className="num text-[11px] text-paper-600">
                    {formatCount(output.width)} x {formatCount(output.height)} px
                  </span>
                </div>
                <div className="mx-auto mt-4" style={{ maxWidth: cssWidth }}>
                  <canvas
                    ref={canvasRef}
                    aria-label={t("Pratinjau twibbon", "Twibbon preview")}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                    style={settings.transparentBg ? CHECKER_STYLE : undefined}
                  />
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {t(
                    "Pratinjau mengikuti ukuran, posisi, bingkai, dan format hasil unduhan.",
                    "The preview follows the size, position, frame, and format of the download.",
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
                    "Foto dan bingkai digambar ke kanvas sesuai posisi, zoom, dan rotasi. Hasil diunduh dalam format yang dipilih.",
                    "The photo and frame are drawn to the canvas using the chosen position, zoom, and rotation. The result downloads in the selected format.",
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
              <Fieldset legend={t("Ukuran kanvas", "Canvas size")}>
                <RadioChips
                  name="twibbon-size"
                  label={t("Ukuran kanvas", "Canvas size")}
                  value={settings.sizeId}
                  options={sizeOptions}
                  onChange={(value) => update({ sizeId: value as TwibbonSizeId })}
                  disabled={processing}
                />
              </Fieldset>

              {settings.sizeId === "custom" ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field
                    id="twibbon-custom-width"
                    label={t("Lebar (px)", "Width (px)")}
                    error={customSizeError}
                  >
                    <TextInput
                      id="twibbon-custom-width"
                      type="number"
                      inputMode="numeric"
                      min={TWIBBON_MIN_SIZE}
                      max={TWIBBON_MAX_SIZE}
                      step={1}
                      value={settings.customWidth}
                      onChange={(event) =>
                        update({ customWidth: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!customSizeValid || undefined}
                    />
                  </Field>
                  <Field
                    id="twibbon-custom-height"
                    label={t("Tinggi (px)", "Height (px)")}
                  >
                    <TextInput
                      id="twibbon-custom-height"
                      type="number"
                      inputMode="numeric"
                      min={TWIBBON_MIN_SIZE}
                      max={TWIBBON_MAX_SIZE}
                      step={1}
                      value={settings.customHeight}
                      onChange={(event) =>
                        update({ customHeight: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!customSizeValid || undefined}
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Kanvas kustom menerima 256–4096 px per sisi.",
                    "A custom canvas accepts 256–4096 px per side.",
                  )}
                </p>
              )}

              <div className="mt-4">
                <ColorControl
                  id="twibbon-bg"
                  label={t("Warna latar", "Background color")}
                  value={settings.background}
                  onChange={(value) => update({ background: value })}
                  disabled={processing || settings.transparentBg}
                  hint={
                    settings.transparentBg
                      ? t(
                          "Nonaktif saat latar transparan dipakai.",
                          "Inactive while the transparent background is on.",
                        )
                      : undefined
                  }
                />
              </div>

              <label
                htmlFor="twibbon-transparent"
                className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800"
              >
                <input
                  id="twibbon-transparent"
                  type="checkbox"
                  checked={settings.transparentBg}
                  onChange={(event) =>
                    update({ transparentBg: event.target.checked })
                  }
                  disabled={processing}
                  className="checkbox-ink h-5 w-5"
                />
                <span>{t("Latar transparan (PNG)", "Transparent background (PNG)")}</span>
              </label>
              {settings.transparentBg ? (
                <p className="mt-1 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Latar dikosongkan dan hasil selalu disimpan sebagai PNG.",
                    "The background is cleared and output is always saved as PNG.",
                  )}
                </p>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              {hasCustomFrame ? (
                <>
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t(
                      "Bingkai kustom dari file yang diunggah dipakai di atas foto. Atur kepekatan dan skalanya di sini.",
                      "Your uploaded custom frame is drawn over the photo. Adjust its opacity and scale here.",
                    )}
                  </p>
                  <div className="mt-3">
                    <CheckField
                      id="twibbon-auto-slot"
                      label={t(
                        "Sesuaikan otomatis ke slot bingkai",
                        "Auto-fit into the frame slot",
                      )}
                      checked={settings.autoSlot}
                      onChange={(checked) =>
                        update({
                          autoSlot: checked,
                          ...(checked && hasFrameSlot && settings.zoom < 1
                            ? { zoom: 1 }
                            : {}),
                        })
                      }
                      disabled={processing}
                      hint={
                        hasFrameSlot
                          ? settings.autoSlot
                            ? t(
                                "Slot transparan terdeteksi. Foto langsung masuk ke area slot; pakai Zoom & Posisi untuk penyesuaian halus.",
                                "A transparent slot was detected. The photo lands in the slot automatically; use Zoom & Position for fine tuning.",
                              )
                            : t(
                                "Slot transparan terdeteksi. Aktifkan agar foto otomatis masuk ke area slot.",
                                "A transparent slot was detected. Turn this on to fit the photo into it automatically.",
                              )
                          : t(
                              "Tidak ada slot transparan tertutup yang terdeteksi di bingkai ini. Foto mengisi kanvas dan bisa diatur manual di bawah.",
                              "No enclosed transparent slot was detected in this frame. The photo fills the canvas and can be positioned manually below.",
                            )
                      }
                    />
                  </div>
                  <div className="mt-4">
                    <Field
                      id="twibbon-frame-opacity"
                      label={t(
                        `Kepekatan bingkai, ${Math.round(settings.frameOpacity * 100)}%`,
                        `Frame opacity, ${Math.round(settings.frameOpacity * 100)}%`,
                      )}
                    >
                      <input
                        id="twibbon-frame-opacity"
                        type="range"
                        min={10}
                        max={100}
                        step={1}
                        value={Math.round(settings.frameOpacity * 100)}
                        onChange={(event) =>
                          update({
                            frameOpacity: Number(event.target.value) / 100,
                          })
                        }
                        disabled={processing}
                        className="range-ink w-full"
                      />
                    </Field>
                  </div>
                  <div className="mt-4">
                    <Fieldset legend={t("Penyusunan bingkai", "Frame fit")}>
                      <RadioChips
                        name="twibbon-frame-fit"
                        label={t("Penyusunan bingkai", "Frame fit")}
                        value={settings.frameFit}
                        options={frameFitOptions}
                        onChange={(value) =>
                          update({ frameFit: value as TwibbonFrameFit })
                        }
                        disabled={processing}
                      />
                    </Fieldset>
                  </div>
                  <div className="mt-4">
                    <Field
                      id="twibbon-frame-scale"
                      label={t(
                        `Skala bingkai, ${Math.round(settings.frameScale * 100)}%`,
                        `Frame scale, ${Math.round(settings.frameScale * 100)}%`,
                      )}
                    >
                      <input
                        id="twibbon-frame-scale"
                        type="range"
                        min={50}
                        max={120}
                        step={1}
                        value={Math.round(settings.frameScale * 100)}
                        onChange={(event) =>
                          update({ frameScale: Number(event.target.value) / 100 })
                        }
                        disabled={processing}
                        className="range-ink w-full"
                      />
                    </Field>
                  </div>
                </>
              ) : (
                <>
                  <Fieldset legend={t("Bingkai bawaan", "Built-in frame")}>
                    <RadioChips
                      name="twibbon-frame"
                      label={t("Bingkai bawaan", "Built-in frame")}
                      value={settings.frameId}
                      options={frameOptions}
                      onChange={(value) =>
                        update({ frameId: value as TwibbonSettings["frameId"] })
                      }
                      disabled={processing}
                    />
                  </Fieldset>

                  <div className="mt-4">
                    <ColorControl
                      id="twibbon-frame-color"
                      label={t("Warna bingkai", "Frame color")}
                      value={settings.frameColor}
                      onChange={(value) => update({ frameColor: value })}
                      disabled={processing || settings.frameId === "none"}
                      hint={
                        settings.frameId === "none"
                          ? t(
                              "Pilih bingkai untuk mengatur warnanya.",
                              "Pick a frame to adjust its color.",
                            )
                          : undefined
                      }
                    />
                  </div>

                  <div className="mt-4">
                    <Field
                      id="twibbon-frame-opacity"
                      label={t(
                        `Kepekatan bingkai, ${Math.round(settings.frameOpacity * 100)}%`,
                        `Frame opacity, ${Math.round(settings.frameOpacity * 100)}%`,
                      )}
                    >
                      <input
                        id="twibbon-frame-opacity"
                        type="range"
                        min={10}
                        max={100}
                        step={1}
                        value={Math.round(settings.frameOpacity * 100)}
                        onChange={(event) =>
                          update({
                            frameOpacity: Number(event.target.value) / 100,
                          })
                        }
                        disabled={processing || settings.frameId === "none"}
                        className="range-ink w-full"
                      />
                    </Field>
                  </div>
                </>
              )}
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Posisi foto", "Photo position")}
                hint={
                  autoSlotActive
                    ? t(
                        "Mode slot otomatis: foto mengisi area slot bingkai. Zoom minimal 1x agar tidak ada celah.",
                        "Auto slot mode: the photo fills the frame slot. Zoom starts at 1x so no gaps appear.",
                      )
                    : undefined
                }
              >
                <RadioChips
                  name="twibbon-photo-fit"
                  label={t("Posisi foto", "Photo position")}
                  value={settings.photoFit}
                  options={photoFitOptions}
                  onChange={(value) =>
                    update({
                      photoFit: value as TwibbonSettings["photoFit"],
                    })
                  }
                  disabled={processing || autoSlotActive}
                />
              </Fieldset>

              <div className="mt-4">
                <Field
                  id="twibbon-zoom"
                  label={t(
                    `Zoom, ${zoomValue.toFixed(2)}x`,
                    `Zoom, ${zoomValue.toFixed(2)}x`,
                  )}
                >
                  <input
                    id="twibbon-zoom"
                    type="range"
                    min={autoSlotActive ? 1 : 0.5}
                    max={3}
                    step={0.05}
                    value={zoomValue}
                    onChange={(event) =>
                      update({ zoom: Number(event.target.value) })
                    }
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  id="twibbon-x"
                  label={t("Posisi horizontal", "Horizontal position")}
                  hint={t("0% ke kiri, 100% ke kanan.", "0% left, 100% right.")}
                >
                  <input
                    id="twibbon-x"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={settings.offsetX}
                    onChange={(event) =>
                      update({ offsetX: Number(event.target.value) })
                    }
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  id="twibbon-y"
                  label={t("Posisi vertikal", "Vertical position")}
                  hint={t("0% ke atas, 100% ke bawah.", "0% top, 100% bottom.")}
                >
                  <input
                    id="twibbon-y"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={settings.offsetY}
                    onChange={(event) =>
                      update({ offsetY: Number(event.target.value) })
                    }
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  id="twibbon-rotation"
                  label={t(
                    `Rotasi, ${Math.round(settings.rotation)}°`,
                    `Rotation, ${Math.round(settings.rotation)}°`,
                  )}
                >
                  <input
                    id="twibbon-rotation"
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={settings.rotation}
                    onChange={(event) =>
                      update({ rotation: Number(event.target.value) })
                    }
                    disabled={processing}
                    className="range-ink w-full"
                  />
                </Field>
              </div>

              <Button
                variant="secondary"
                onClick={() =>
                  update({
                    photoFit: "cover",
                    zoom: 1,
                    offsetX: 50,
                    offsetY: 50,
                    rotation: 0,
                  })
                }
                disabled={processing}
                className="mt-3"
                icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                {t("Atur ulang posisi", "Reset position")}
              </Button>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format hasil", "Output format")}>
                <RadioChips
                  name="twibbon-format"
                  label={t("Format hasil", "Output format")}
                  value={effectiveFormat}
                  options={[
                    { value: "png", label: "PNG" },
                    { value: "jpeg", label: "JPG", disabled: settings.transparentBg },
                  ]}
                  onChange={(value) =>
                    update({ format: value as TwibbonImageFormat })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {effectiveFormat === "jpeg" ? (
                <div className="mt-4">
                  <Field
                    id="twibbon-quality"
                    label={t(
                      `Kualitas, ${Math.round(settings.quality * 100)}%`,
                      `Quality, ${Math.round(settings.quality * 100)}%`,
                    )}
                  >
                    <input
                      id="twibbon-quality"
                      type="range"
                      min={0.3}
                      max={0.95}
                      step={0.05}
                      value={settings.quality}
                      onChange={(event) =>
                        update({ quality: Number(event.target.value) })
                      }
                      disabled={processing}
                      className="range-ink w-full"
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {t(
                    "PNG menyimpan kualitas penuh dan mendukung latar transparan.",
                    "PNG keeps full quality and supports transparent backgrounds.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membuat twibbon", "Making twibbon")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleProcess}
                  disabled={disabled}
                >
                  {t("Buat twibbon", "Make twibbon")}
                </Button>
              )}

              {!photoFile ? (
                <WorkbenchNote>
                  {t(
                    "Pilih satu foto untuk mulai membuat twibbon.",
                    "Select one photo to start making a twibbon.",
                  )}
                </WorkbenchNote>
              ) : !customSizeValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki ukuran kanvas kustom terlebih dahulu.",
                    "Fix the custom canvas size first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "File asli tidak diubah. Hasil bisa diunduh sebagai PNG atau JPG.",
                    "Original files are untouched. The result can be downloaded as PNG or JPG.",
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
                  <Alert
                    tone="info"
                    title={t("Diproses dihentikan", "Processing stopped")}
                  >
                    {t(
                      "Foto dan bingkai tetap ada dan bisa diproses ulang.",
                      "Your photo and frame are still here and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          job.result ? (
            <ResultCard
              result={job.result}
              onAgain={job.reset}
              onClear={job.reset}
            />
          ) : null
        }
      />

      {!processing && !job.result ? (
        <StickyActionBar
          countLabel={`${formatCount(output.width)} x ${formatCount(output.height)} px / ${effectiveFormat.toUpperCase()}`}
          buttonLabel={t("Buat twibbon", "Make twibbon")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
