import { Info, Stamp } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckField } from "../../components/creative/CheckField";
import { ColorControl } from "../../components/creative/ColorControl";
import { RangeField } from "../../components/creative/RangeField";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import { BatchResultCard, ResultCard } from "../../components/tools/ResultCard";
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
  controlClass,
  Field,
  Fieldset,
  RadioChips,
  SelectInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useCreativeFonts } from "../../hooks/useCreativeFonts";
import { useFileImage } from "../../hooks/useFileImages";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { downloadBlob } from "../../lib/fs/download";
import { createZip } from "../../lib/fs/zip";
import { formatCount } from "../../lib/format/bytes";
import {
  baseName,
  sanitizeFileName,
  uniqueFileName,
} from "../../lib/format/names";
import {
  fontOptions,
  type CreativeFontId,
} from "../../lib/image/creative";
import {
  drawWatermarkCanvas,
  prepareWatermarkLogo,
  renderWatermarkFile,
  WATERMARK_POSITIONS,
  type PreparedWatermarkLogo,
  type WatermarkFormat,
  type WatermarkMode,
  type WatermarkPositionId,
  type WatermarkSettings,
} from "../../lib/image/watermark";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";
import { LIMITS } from "../../lib/validation/limits";

const STORAGE_KEY = "utilo:watermark:settings";

const DEFAULT_SETTINGS: WatermarkSettings = {
  mode: "text",
  text: "© Nama Kamu",
  font: "sans",
  bold: true,
  italic: false,
  fontSize: 48,
  color: "#FFFFFF",
  opacity: 50,
  rotation: 0,
  stroke: false,
  strokeWidth: 2,
  strokeColor: "#000000",
  shadow: true,
  logoScale: 25,
  positionId: "bottom-right",
  customX: 50,
  customY: 88,
  margin: 4,
  tile: false,
  tileGap: 40,
  format: "original",
  quality: 0.9,
};

type WatermarkJobResult = {
  results: ResultFile[];
  zip: Blob | null;
  zipName: string;
  totalBefore: number;
};

export function ImageWatermarkPage() {
  const { locale, t } = useLocale();
  const tool = getTool("image-watermark", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const filesPicker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const logoPicker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<WatermarkJobResult>();
  const fontsReady = useCreativeFonts();

  const [stored, setStored] = useStoredState<Partial<WatermarkSettings>>(
    STORAGE_KEY,
    DEFAULT_SETTINGS,
  );
  const settings = useMemo<WatermarkSettings>(
    () => ({ ...DEFAULT_SETTINGS, ...stored }),
    [stored],
  );
  const [previewId, setPreviewId] = useState("");
  const files = filesPicker.files;
  const processing = job.isProcessing;
  const previewFile =
    files.find((item) => item.id === previewId) ?? files[0] ?? null;
  const previewImage = useFileImage(previewFile?.file ?? null);
  const logoFile = logoPicker.files[0] ?? null;
  const logoImage = useFileImage(logoFile?.file ?? null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const designWidth =
    previewImage?.naturalWidth ?? previewFile?.width ?? 640;
  const designHeight =
    previewImage?.naturalHeight ?? previewFile?.height ?? 640;
  const previewScale = Math.min(460 / designWidth, 560 / designHeight);
  const cssWidth = Math.max(1, Math.round(designWidth * previewScale));

  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;

  const textMissing = settings.mode === "text" && !settings.text.trim();
  const textError = textMissing
    ? t(
        "Isi teks watermark terlebih dahulu.",
        "Enter watermark text first.",
      )
    : undefined;
  const logoMissing = settings.mode === "logo" && !logoFile;

  const canProcess =
    files.length > 0 &&
    !overBatch &&
    !textMissing &&
    !logoMissing &&
    !processing;

  const positionItem =
    WATERMARK_POSITIONS.find((item) => item.id === settings.positionId) ??
    WATERMARK_POSITIONS[WATERMARK_POSITIONS.length - 1];
  const positionLabel = t(positionItem.label, positionItem.labelEn);
  const modeLabel =
    settings.mode === "text" ? t("Teks", "Text") : "Logo";
  const formatLabel =
    settings.format === "original"
      ? t("Asli", "Original")
      : settings.format.toUpperCase();

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function update(patch: Partial<WatermarkSettings>) {
    invalidate();
    setStored({ ...settings, ...patch });
  }

  async function handleAdd(incoming: File[]) {
    job.reset();
    await filesPicker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    if (id === previewId) setPreviewId("");
    filesPicker.removeFile(id);
  }

  async function handleAddLogo(incoming: File[]) {
    job.reset();
    await logoPicker.addFiles(incoming);
  }

  function handleRemoveLogo(id: string) {
    job.reset();
    logoPicker.removeFile(id);
  }

  function handleProcess() {
    if (!canProcess) return;
    const batch = files;
    const current = settings;
    const logoSource = settings.mode === "logo" ? logoFile : null;
    const before = totalBytes(batch);

    void job.run(async (signal, report) => {
      let prepared: PreparedWatermarkLogo | null = null;
      try {
        if (logoSource) {
          report({
            value: 3,
            label: t("Menyiapkan logo...", "Preparing logo..."),
          });
          prepared = await prepareWatermarkLogo(logoSource.file);
        }

        const results: ResultFile[] = [];
        const usedNames = new Set<string>();
        const totalFiles = batch.length;

        for (let index = 0; index < totalFiles; index += 1) {
          const item = batch[index];
          const rendered = await renderWatermarkFile(
            item.file,
            prepared?.logo ?? null,
            current,
            signal,
            (event) =>
              report({
                value:
                  5 + ((index + event.value / 100) / totalFiles) * 85,
                label: t(
                  `File ${index + 1} dari ${totalFiles}. ${event.label}`,
                  `File ${index + 1} of ${totalFiles}. ${event.label}`,
                ),
              }),
          );

          const proposal = sanitizeFileName(
            `${baseName(item.name)}-watermark.${rendered.extension}`,
          );
          results.push({
            name: uniqueFileName(proposal, usedNames),
            blob: rendered.blob,
            beforeBytes: item.size,
            afterBytes: rendered.blob.size,
            note: t(
              `${formatCount(rendered.width)} x ${formatCount(rendered.height)} px (${rendered.extension.toUpperCase()}).`,
              `${formatCount(rendered.width)} x ${formatCount(rendered.height)} px (${rendered.extension.toUpperCase()}).`,
            ),
          });
        }

        let zip: Blob | null = null;
        let zipName = "";
        if (results.length > 1) {
          zip = await createZip(
            results.map((item) => ({ name: item.name, blob: item.blob })),
            (event) =>
              report({
                value: 92 + (event.value / 100) * 8,
                label: event.label,
              }),
          );
          zipName = sanitizeFileName(
            `${baseName(batch[0]?.name ?? t("watermark", "watermark"))}-watermark.zip`,
          );
        }

        report({ value: 100, label: t("Selesai", "Done") });
        return {
          results,
          zip,
          zipName,
          totalBefore: before,
        } satisfies WatermarkJobResult;
      } finally {
        prepared?.close();
      }
    });
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fontsReady) return;
    const width = designWidth;
    const height = designHeight;
    const dpr =
      typeof window !== "undefined"
        ? Math.min(2, window.devicePixelRatio || 1)
        : 1;
    const scale = Math.min(460 / width, 560 / height) * dpr;
    const pixelW = Math.max(1, Math.round(width * scale));
    const pixelH = Math.max(1, Math.round(height * scale));
    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(pixelW / width, 0, 0, pixelH / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (!previewImage) return;
    drawWatermarkCanvas(ctx, {
      width,
      height,
      image: previewImage,
      logo: logoImage
        ? {
            image: logoImage,
            width: logoImage.naturalWidth,
            height: logoImage.naturalHeight,
          }
        : null,
      settings,
    });
  }, [fontsReady, previewImage, logoImage, settings, designWidth, designHeight]);

  const modeOptions: { value: WatermarkMode; label: string }[] = [
    { value: "text", label: t("Teks", "Text") },
    { value: "logo", label: "Logo" },
  ];

  const formatOptions: { value: WatermarkFormat; label: string }[] = [
    { value: "original", label: t("Asli", "Original") },
    { value: "png", label: "PNG" },
    { value: "jpeg", label: "JPG" },
    { value: "webp", label: "WebP" },
  ];

  const positionOptions = WATERMARK_POSITIONS.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
  }));

  const fontSelectOptions = fontOptions();

  const summaryItems = [
    { label: t("Mode", "Mode"), value: modeLabel },
    {
      label: settings.mode === "text" ? t("Teks", "Text") : t("Logo", "Logo"),
      value:
        settings.mode === "text"
          ? settings.text.trim() || "-"
          : logoFile?.name ?? "-",
      title: settings.mode === "text" ? settings.text : logoFile?.name,
    },
    {
      label: t("Posisi", "Position"),
      value: settings.tile
        ? t(
            `Ubin, jarak ${settings.tileGap} px`,
            `Tile, gap ${settings.tileGap} px`,
          )
        : positionLabel,
    },
    { label: t("Format", "Format"), value: formatLabel },
    {
      label: t("Gambar", "Images"),
      value: files.length > 0 ? formatCount(files.length) : "-",
    },
  ];

  const result = job.result;
  const zipBlob = result?.zip ?? null;
  const zipName = result?.zipName ?? "";
  const singleResult = result?.results.length === 1 ? result.results[0] : null;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                multiple
                onFiles={(incoming) => void handleAdd(incoming)}
                disabled={processing}
                compact={files.length > 0}
                icon="image"
                title={
                  files.length > 0
                    ? t("Tambah gambar lain", "Add more images")
                    : t("Tarik gambar ke sini", "Drop images here")
                }
                hint={t(
                  `JPG, PNG, atau WebP. Hingga ${LIMITS.imageMaxCount} gambar sekaligus.`,
                  `JPG, PNG, or WebP. Up to ${LIMITS.imageMaxCount} images at once.`,
                )}
                buttonLabel={
                  files.length > 0
                    ? t("Tambah gambar", "Add images")
                    : t("Pilih gambar", "Select images")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={filesPicker.errors}
                  onDismiss={filesPicker.clearErrors}
                />
              </div>

              {overBatch ? (
                <div className="mt-4">
                  <Alert
                    tone="warning"
                    title={t(
                      "Total gambar terlalu besar",
                      "Total image size too large",
                    )}
                  >
                    {t(
                      "Total gambar melewati batas 200 MB sekali proses. Hapus beberapa gambar lalu beri watermark dalam beberapa kelompok.",
                      "Total image size exceeds the 200 MB per-run limit. Remove some images and watermark them in smaller batches.",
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
                  <Stamp
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t(
                    "Tambahkan satu atau beberapa gambar, lalu tempel teks atau logo watermark di panel pengaturan.",
                    "Add one or more images, then place a text or logo watermark in the settings panel.",
                  )}
                </p>
              )}

              {settings.mode === "logo" ? (
                <div className="mt-5 border-t border-paper-200 pt-5">
                  <Dropzone
                    accept={IMAGE_ACCEPT}
                    onFiles={(incoming) => void handleAddLogo(incoming)}
                    disabled={processing}
                    compact={Boolean(logoFile)}
                    icon="image"
                    title={
                      logoFile
                        ? t("Ganti logo watermark", "Replace watermark logo")
                        : t("Tambah logo watermark", "Add watermark logo")
                    }
                    hint={
                      logoFile
                        ? t(
                            "Logo diskalakan dari sisi terpendek gambar.",
                            "The logo is scaled from the image's shorter side.",
                          )
                        : t(
                            "PNG transparan paling rapi. Logo diskalakan dari sisi terpendek gambar.",
                            "A transparent PNG works best. The logo is scaled from the image's shorter side.",
                          )
                    }
                    buttonLabel={
                      logoFile
                        ? t("Ganti logo", "Replace logo")
                        : t("Pilih logo", "Select logo")
                    }
                  />
                  <div className="mt-4 space-y-2">
                    <ErrorAlerts
                      errors={logoPicker.errors}
                      onDismiss={logoPicker.clearErrors}
                    />
                  </div>
                  {logoFile ? (
                    <div className="mt-4">
                      <FileList
                        files={logoPicker.files}
                        label={t("Logo watermark", "Watermark logo")}
                        onRemove={handleRemoveLogo}
                        disabled={processing}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {files.length > 0 && previewFile ? (
              <div
                data-workbench-preview
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t("Pratinjau watermark", "Watermark preview")}
                  </h3>
                  <span className="num text-[11px] text-paper-600">
                    {formatCount(designWidth)} x {formatCount(designHeight)} px
                  </span>
                </div>

                {files.length > 1 ? (
                  <div className="mt-3 max-w-sm">
                    <Field
                      id="watermark-preview-select"
                      label={t(
                        "Pilih gambar untuk pratinjau",
                        "Choose an image to preview",
                      )}
                    >
                      <SelectInput
                        id="watermark-preview-select"
                        value={previewFile.id}
                        onChange={(event) => setPreviewId(event.target.value)}
                        disabled={processing}
                      >
                        {files.map((item, index) => (
                          <option key={item.id} value={item.id}>
                            {`${index + 1}. ${item.name}`}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                  </div>
                ) : null}

                <div className="mx-auto mt-4" style={{ maxWidth: cssWidth }}>
                  <canvas
                    ref={canvasRef}
                    aria-label={t(
                      "Pratinjau watermark gambar",
                      "Image watermark preview",
                    )}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                  />
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {t(
                    "Posisi, ukuran, rotasi, dan kepekatan di pratinjau sama dengan hasil unduhan.",
                    "Position, size, rotation, and opacity in the preview match the downloaded result.",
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
                    "Watermark ditempel ke salinan gambar sesuai posisi, ukuran, dan opacity pratinjau. File asli tidak diubah.",
                    "The watermark is placed on a copy of the image to match the preview's position, size, and opacity. Original files are untouched.",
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
              <Fieldset legend={t("Jenis watermark", "Watermark type")}>
                <RadioChips
                  name="watermark-mode"
                  label={t("Jenis watermark", "Watermark type")}
                  value={settings.mode}
                  options={modeOptions}
                  onChange={(value) =>
                    update({ mode: value as WatermarkMode })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.mode === "text" ? (
                <>
                  <div className="mt-4">
                    <Field
                      id="watermark-text"
                      label={t("Teks watermark", "Watermark text")}
                      error={textError}
                      hint={t(
                        "Boleh lebih dari satu baris.",
                        "Multiple lines are allowed.",
                      )}
                    >
                      <textarea
                        id="watermark-text"
                        rows={3}
                        value={settings.text}
                        onChange={(event) =>
                          update({ text: event.target.value })
                        }
                        disabled={processing}
                        placeholder={t(
                          "Contoh: © Nama Kamu",
                          "Example: © Your Name",
                        )}
                        aria-invalid={textMissing || undefined}
                        className={`${controlClass} resize-y py-2.5 leading-relaxed`}
                      />
                    </Field>
                  </div>

                  <div className="mt-4">
                    <Field id="watermark-font" label={t("Font", "Font")}>
                      <SelectInput
                        id="watermark-font"
                        value={settings.font}
                        onChange={(event) =>
                          update({
                            font: event.target.value as CreativeFontId,
                          })
                        }
                        disabled={processing}
                      >
                        {fontSelectOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </SelectInput>
                    </Field>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <CheckField
                      id="watermark-bold"
                      label={t("Tebal", "Bold")}
                      checked={settings.bold}
                      onChange={(checked) => update({ bold: checked })}
                      disabled={processing}
                    />
                    <CheckField
                      id="watermark-italic"
                      label={t("Miring", "Italic")}
                      checked={settings.italic}
                      onChange={(checked) => update({ italic: checked })}
                      disabled={processing}
                    />
                  </div>

                  <div className="mt-3 space-y-4">
                    <RangeField
                      id="watermark-font-size"
                      label={t(
                        `Ukuran font, ${settings.fontSize} px`,
                        `Font size, ${settings.fontSize} px`,
                      )}
                      value={settings.fontSize}
                      min={12}
                      max={240}
                      step={1}
                      onChange={(value) => update({ fontSize: value })}
                      disabled={processing}
                    />
                    <RangeField
                      id="watermark-opacity"
                      label={t(
                        `Kepekatan, ${settings.opacity}%`,
                        `Opacity, ${settings.opacity}%`,
                      )}
                      value={settings.opacity}
                      min={5}
                      max={100}
                      step={1}
                      onChange={(value) => update({ opacity: value })}
                      disabled={processing}
                    />
                    <RangeField
                      id="watermark-rotation"
                      label={t(
                        `Rotasi, ${settings.rotation}°`,
                        `Rotation, ${settings.rotation}°`,
                      )}
                      value={settings.rotation}
                      min={-180}
                      max={180}
                      step={1}
                      onChange={(value) => update({ rotation: value })}
                      disabled={processing}
                    />
                  </div>

                  <div className="mt-3">
                    <CheckField
                      id="watermark-stroke"
                      label={t("Garis tepi teks", "Text outline")}
                      checked={settings.stroke}
                      onChange={(checked) => update({ stroke: checked })}
                      disabled={processing}
                    />
                  </div>

                  {settings.stroke ? (
                    <div className="mt-3 space-y-4">
                      <RangeField
                        id="watermark-stroke-width"
                        label={t(
                          `Tebal garis, ${settings.strokeWidth} px`,
                          `Outline width, ${settings.strokeWidth} px`,
                        )}
                        value={settings.strokeWidth}
                        min={0.5}
                        max={10}
                        step={0.5}
                        onChange={(value) =>
                          update({ strokeWidth: value })
                        }
                        disabled={processing}
                      />
                      <ColorControl
                        id="watermark-stroke-color"
                        label={t("Warna garis tepi", "Outline color")}
                        value={settings.strokeColor}
                        onChange={(value) =>
                          update({ strokeColor: value })
                        }
                        disabled={processing}
                      />
                    </div>
                  ) : null}

                  <div className="mt-4">
                    <ColorControl
                      id="watermark-color"
                      label={t("Warna teks", "Text color")}
                      value={settings.color}
                      onChange={(value) => update({ color: value })}
                      disabled={processing}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="mt-4">
                    <RangeField
                      id="watermark-logo-scale"
                      label={t(
                        `Ukuran logo, ${settings.logoScale}% dari sisi terpendek`,
                        `Logo size, ${settings.logoScale}% of shorter side`,
                      )}
                      value={settings.logoScale}
                      min={5}
                      max={80}
                      step={1}
                      onChange={(value) => update({ logoScale: value })}
                      disabled={processing}
                    />
                  </div>
                  {!logoFile ? (
                    <p className="mt-1 text-xs leading-relaxed text-paper-600">
                      {t(
                        "Tambahkan logo lewat area unggah di sebelah kiri.",
                        "Add a logo using the upload area on the left.",
                      )}
                    </p>
                  ) : null}
                  <div className="mt-4">
                    <RangeField
                      id="watermark-opacity"
                      label={t(
                        `Kepekatan, ${settings.opacity}%`,
                        `Opacity, ${settings.opacity}%`,
                      )}
                      value={settings.opacity}
                      min={5}
                      max={100}
                      step={1}
                      onChange={(value) => update({ opacity: value })}
                      disabled={processing}
                    />
                  </div>
                  <div className="mt-4">
                    <RangeField
                      id="watermark-rotation"
                      label={t(
                        `Rotasi, ${settings.rotation}°`,
                        `Rotation, ${settings.rotation}°`,
                      )}
                      value={settings.rotation}
                      min={-180}
                      max={180}
                      step={1}
                      onChange={(value) => update({ rotation: value })}
                      disabled={processing}
                    />
                  </div>
                </>
              )}

              <div className="mt-3">
                <CheckField
                  id="watermark-shadow"
                  label={t("Bayangan lembut", "Soft shadow")}
                  checked={settings.shadow}
                  onChange={(checked) => update({ shadow: checked })}
                  disabled={processing}
                  hint={t(
                    "Membantu watermark tetap terbaca di latar terang maupun gelap.",
                    "Helps the watermark stay readable on light and dark backgrounds.",
                  )}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Posisi watermark", "Watermark position")}
                hint={
                  settings.tile
                    ? t(
                        "Posisi tidak dipakai saat pola ubin aktif.",
                        "Position is unused while tiling is on.",
                      )
                    : undefined
                }
              >
                <RadioChips
                  name="watermark-position"
                  label={t("Posisi watermark", "Watermark position")}
                  value={settings.positionId}
                  options={positionOptions}
                  onChange={(value) =>
                    update({
                      positionId: value as WatermarkPositionId,
                    })
                  }
                  disabled={processing || settings.tile}
                />
              </Fieldset>

              <div className="mt-4">
                <RangeField
                  id="watermark-margin"
                  label={t(
                    `Margin, ${settings.margin}%`,
                    `Margin, ${settings.margin}%`,
                  )}
                  hint={t(
                    "Jarak dari tepi gambar dalam persen sisi terpendek.",
                    "Distance from the image edge as a percentage of the shorter side.",
                  )}
                  value={settings.margin}
                  min={0}
                  max={30}
                  step={1}
                  onChange={(value) => update({ margin: value })}
                  disabled={processing || settings.tile}
                />
              </div>

              {settings.positionId === "custom" && !settings.tile ? (
                <div className="mt-4 space-y-4">
                  <RangeField
                    id="watermark-custom-x"
                    label={t(
                      `Posisi horizontal, ${settings.customX}%`,
                      `Horizontal position, ${settings.customX}%`,
                    )}
                    hint={t(
                      "0% kiri, 100% kanan.",
                      "0% left, 100% right.",
                    )}
                    value={settings.customX}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(value) => update({ customX: value })}
                    disabled={processing}
                  />
                  <RangeField
                    id="watermark-custom-y"
                    label={t(
                      `Posisi vertikal, ${settings.customY}%`,
                      `Vertical position, ${settings.customY}%`,
                    )}
                    hint={t("0% atas, 100% bawah.", "0% top, 100% bottom.")}
                    value={settings.customY}
                    min={0}
                    max={100}
                    step={1}
                    onChange={(value) => update({ customY: value })}
                    disabled={processing}
                  />
                </div>
              ) : null}

              <div className="mt-3">
                <CheckField
                  id="watermark-tile"
                  label={t("Pola ubin (tile)", "Tiled pattern")}
                  checked={settings.tile}
                  onChange={(checked) => update({ tile: checked })}
                  disabled={processing}
                  hint={t(
                    "Ulangi watermark di seluruh gambar dengan jarak tetap.",
                    "Repeat the watermark across the image at a fixed spacing.",
                  )}
                />
              </div>

              {settings.tile ? (
                <div className="mt-3">
                  <RangeField
                    id="watermark-tile-gap"
                    label={t(
                      `Jarak antar watermark, ${settings.tileGap} px`,
                      `Spacing between watermarks, ${settings.tileGap} px`,
                    )}
                    value={settings.tileGap}
                    min={0}
                    max={240}
                    step={4}
                    onChange={(value) => update({ tileGap: value })}
                    disabled={processing}
                  />
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format hasil", "Output format")}>
                <RadioChips
                  name="watermark-format"
                  label={t("Format hasil", "Output format")}
                  value={settings.format}
                  options={formatOptions}
                  onChange={(value) =>
                    update({ format: value as WatermarkFormat })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.format !== "png" ? (
                <div className="mt-4">
                  <RangeField
                    id="watermark-quality"
                    label={t(
                      `Kualitas, ${Math.round(settings.quality * 100)}%`,
                      `Quality, ${Math.round(settings.quality * 100)}%`,
                    )}
                    hint={
                      settings.format === "original"
                        ? t(
                            "Untuk format asli, kualitas berlaku pada JPG/WebP; PNG tetap tanpa kompresi lossy.",
                            "For original format, quality applies to JPG/WebP; PNG stays lossless.",
                          )
                        : t(
                            "Berlaku untuk JPG dan WebP.",
                            "Applies to JPG and WebP.",
                          )
                    }
                    value={settings.quality}
                    min={0.3}
                    max={0.95}
                    step={0.05}
                    onChange={(value) => update({ quality: value })}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {t(
                    "PNG menyimpan gambar tanpa kompresi lossy dan mempertahankan transparansi.",
                    "PNG saves the image without lossy compression and keeps transparency.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menempelkan watermark", "Adding watermark")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleProcess}
                  disabled={!canProcess}
                >
                  {t("Beri watermark", "Add watermark")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu gambar untuk mulai memberi watermark.",
                    "Select at least one image to start adding a watermark.",
                  )}
                </WorkbenchNote>
              ) : overBatch ? (
                <WorkbenchNote>
                  {t(
                    "Total gambar melewati 200 MB. Kurangi jumlah gambar terlebih dahulu.",
                    "Total image size exceeds 200 MB. Remove some images first.",
                  )}
                </WorkbenchNote>
              ) : textMissing ? (
                <WorkbenchNote>
                  {t(
                    "Isi teks watermark terlebih dahulu.",
                    "Enter watermark text first.",
                  )}
                </WorkbenchNote>
              ) : logoMissing ? (
                <WorkbenchNote>
                  {t(
                    "Pilih logo watermark lewat area unggah.",
                    "Select a watermark logo in the upload area.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "File asli tidak diubah. Satu gambar diunduh langsung; beberapa gambar juga dikemas sebagai ZIP.",
                    "Original files are untouched. One image downloads directly; multiple images are also packed as a ZIP.",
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
                      "Gambar dan pengaturan tetap ada dan bisa diproses ulang.",
                      "Your images and settings are still here and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            singleResult ? (
              <ResultCard
                result={singleResult}
                onAgain={job.reset}
                onClear={job.reset}
              />
            ) : result.results.length > 1 ? (
              <BatchResultCard
                results={result.results}
                totalBefore={result.totalBefore}
                onDownload={(item) => downloadBlob(item.blob, item.name)}
                onDownloadAll={
                  zipBlob && zipName
                    ? () => downloadBlob(zipBlob, zipName)
                    : undefined
                }
                onAgain={job.reset}
                onClear={job.reset}
              />
            ) : null
          ) : null
        }
      />

      {!processing && !job.result ? (
        <StickyActionBar
          countLabel={
            files.length > 0
              ? `${formatCount(files.length)} ${t("gambar", "images")} / ${modeLabel} / ${formatLabel}`
              : t("Pilih gambar dulu", "Select images first")
          }
          buttonLabel={t("Beri watermark", "Add watermark")}
          onClick={handleProcess}
          disabled={!canProcess}
        />
      ) : null}
    </ToolPage>
  );
}
