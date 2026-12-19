import { Images, Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckField } from "../../components/creative/CheckField";
import { ColorControl } from "../../components/creative/ColorControl";
import { RangeField } from "../../components/creative/RangeField";
import { ThemeSwatches } from "../../components/creative/ThemeSwatches";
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
  SelectInput,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useCreativeFonts } from "../../hooks/useCreativeFonts";
import { useSourceImages } from "../../hooks/useFileImages";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  collageOutputSize,
  COLLAGE_CANVAS_PRESETS,
  COLLAGE_FRAME_STYLES,
  COLLAGE_LAYOUTS,
  COLLAGE_MAX_CELLS,
  COLLAGE_MAX_GRID,
  COLLAGE_MAX_SIZE,
  COLLAGE_MIN_SIZE,
  COLLAGE_PHOTO_FILTERS,
  COLLAGE_THEMES,
  DEFAULT_COLLAGE_ADJUSTMENT,
  drawCollagePhotoCell,
  drawCollageScene,
  getCollageGrid,
  getCollageThemeColors,
  isCollageGridValid,
  renderCollage,
  resolveCollageTheme,
  type CollageFrameStyle,
  type CollageLayoutId,
  type CollagePhotoAdjustment,
  type CollagePhotoFilter,
  type CollageSettings,
  type CollageTextAlign,
  type CollageThemeId,
} from "../../lib/image/collage";
import {
  fontOptions,
  patternOptions,
  type CreativeFontId,
} from "../../lib/image/creative";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";
import { LIMITS } from "../../lib/validation/limits";

const STORAGE_KEY = "utilo:collage:settings";
const ADJUSTMENTS_KEY = "utilo:collage:adjustments";

function createDefaults(locale: "id" | "en"): CollageSettings {
  return {
    layoutId: "grid-2x2",
    cols: 2,
    rows: 2,
    canvasId: "square",
    customWidth: 1080,
    customHeight: 1080,
    themeId: "maroon-floral",
    patternId: "theme",
    bgColor: null,
    accentColor: null,
    textColor: null,
    frameStyle: "none",
    frameColor: "#FFFFFF",
    photoFilter: "none",
    padding: 48,
    gap: 16,
    radius: 16,
    photoBorder: 8,
    photoBorderColor: "#FFFFFF",
    shadow: true,
    photoFit: "cover",
    title: "",
    caption: locale === "en" ? "Your Name" : "Nama Kamu",
    date: "2026",
    titleFont: "serif",
    captionFont: "sans",
    dateFont: "mono",
    titleSize: 64,
    captionSize: 40,
    dateSize: 28,
    textAlign: "center",
    uppercase: false,
    titleAccent: true,
    format: "png",
    quality: 0.9,
  };
}

export function PhotoCollagePage() {
  const { locale, t } = useLocale();
  const tool = getTool("photo-collage", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: COLLAGE_MAX_CELLS,
    build,
  });
  const job = useJob<ResultFile>();
  const fontsReady = useCreativeFonts();

  const [stored, setStored] = useStoredState<Partial<CollageSettings>>(
    STORAGE_KEY,
    createDefaults(locale),
  );
  const settings = useMemo<CollageSettings>(
    () => ({ ...createDefaults(locale), ...stored }),
    [locale, stored],
  );
  const [adjustments, setAdjustments] = useStoredState<
    Record<string, CollagePhotoAdjustment>
  >(ADJUSTMENTS_KEY, {});
  const [selectedPhotoId, setSelectedPhotoId] = useState("");
  const files = picker.files;
  const images = useSourceImages(files);
  const processing = job.isProcessing;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const grid = getCollageGrid(settings);
  const cellCount = grid.cols * grid.rows;
  const usedFiles = useMemo(
    () => files.slice(0, cellCount),
    [files, cellCount],
  );
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;

  const output = collageOutputSize(settings);
  const cssScale = Math.min(440 / output.width, 560 / output.height);
  const cssWidth = Math.max(1, Math.round(output.width * cssScale));

  const gridValid =
    settings.layoutId !== "custom" ||
    isCollageGridValid(settings.cols, settings.rows);
  const gridError = gridValid
    ? undefined
    : t(
        `Kolom dan baris harus bilangan bulat 1–${COLLAGE_MAX_GRID}, total maksimal ${COLLAGE_MAX_CELLS} sel.`,
        `Columns and rows must be whole numbers 1–${COLLAGE_MAX_GRID}, ${COLLAGE_MAX_CELLS} cells total.`,
      );

  const canvasValid =
    settings.canvasId !== "custom" ||
    (Number.isFinite(settings.customWidth) &&
      Number.isFinite(settings.customHeight) &&
      settings.customWidth >= COLLAGE_MIN_SIZE &&
      settings.customWidth <= COLLAGE_MAX_SIZE &&
      settings.customHeight >= COLLAGE_MIN_SIZE &&
      settings.customHeight <= COLLAGE_MAX_SIZE);
  const canvasError = canvasValid
    ? undefined
    : t(
        `Lebar dan tinggi harus ${COLLAGE_MIN_SIZE}–${COLLAGE_MAX_SIZE} px.`,
        `Width and height must be ${COLLAGE_MIN_SIZE}–${COLLAGE_MAX_SIZE} px.`,
      );

  const resolved = resolveCollageTheme(settings);
  const theme =
    COLLAGE_THEMES.find((item) => item.id === settings.themeId) ??
    COLLAGE_THEMES[0];
  const themeLabel = t(theme.label, theme.labelEn);
  const hasColorOverride = Boolean(
    settings.bgColor || settings.accentColor || settings.textColor,
  );

  const activePhotoId = files.some((file) => file.id === selectedPhotoId)
    ? selectedPhotoId
    : (files[0]?.id ?? "");
  const activeAdjustment = activePhotoId
    ? (adjustments[activePhotoId] ?? DEFAULT_COLLAGE_ADJUSTMENT)
    : DEFAULT_COLLAGE_ADJUSTMENT;

  const canProcess =
    files.length > 0 && gridValid && canvasValid && !overBatch && !processing;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function update(patch: Partial<CollageSettings>) {
    invalidate();
    setStored({ ...settings, ...patch });
  }

  function updateAdjustment(patch: Partial<CollagePhotoAdjustment>) {
    if (!activePhotoId) return;
    invalidate();
    setAdjustments({
      ...adjustments,
      [activePhotoId]: { ...activeAdjustment, ...patch },
    });
  }

  function resetAdjustment() {
    if (!activePhotoId) return;
    invalidate();
    setAdjustments({
      ...adjustments,
      [activePhotoId]: { ...DEFAULT_COLLAGE_ADJUSTMENT },
    });
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || usedFiles.length === 0 || !fontsReady) return;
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
    const sceneScale = Math.min(width, height) / 1080;
    const cells = drawCollageScene(
      ctx,
      width,
      height,
      settings,
      usedFiles.length,
    );
    const themeColors = getCollageThemeColors(settings);
    cells.forEach((cell, index) => {
      const file = usedFiles[index];
      const image = file ? images[file.id] : undefined;
      if (!file || !image) return;
      drawCollagePhotoCell(
        ctx,
        cell,
        {
          image,
          width: image.naturalWidth,
          height: image.naturalHeight,
          adjustment:
            adjustments[file.id] ?? DEFAULT_COLLAGE_ADJUSTMENT,
        },
        settings,
        themeColors,
        sceneScale,
      );
    });
  }, [
    fontsReady,
    output.width,
    output.height,
    usedFiles,
    images,
    adjustments,
    settings,
  ]);

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleMove(id: string, direction: "up" | "down") {
    job.reset();
    picker.moveFile(id, direction);
  }

  function handleProcess() {
    if (!canProcess) return;
    const batch = usedFiles;
    const current = settings;
    const adjustmentSnapshot = adjustments;

    void job.run(async (signal, report) => {
      const result = await renderCollage(
        batch.map((file) => ({
          file: file.file,
          adjustment:
            adjustmentSnapshot[file.id] ?? DEFAULT_COLLAGE_ADJUSTMENT,
        })),
        current,
        signal,
        report,
      );
      return {
        name: sanitizeFileName(
          `${baseName(batch[0]?.name ?? t("kolase", "collage"))}-kolase.${result.extension}`,
        ),
        blob: result.blob,
        beforeBytes: totalBytes(batch),
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
        ),
      } satisfies ResultFile;
    });
  }

  const layoutOptions = COLLAGE_LAYOUTS.map((item) => ({
    value: item.id,
    label: item.id === "custom" ? t("Kustom", "Custom") : item.label,
  }));

  const canvasOptions = COLLAGE_CANVAS_PRESETS.map((preset) => ({
    value: preset.id,
    label: preset.id === "custom" ? t("Kustom", "Custom") : preset.label,
  }));

  const themeSwatches = COLLAGE_THEMES.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
    bg: item.bg,
    accent: item.accent,
  }));

  const patternSelectOptions = [
    { value: "theme", label: t("Ikut tema", "Follow theme") },
    ...patternOptions(),
  ];

  const fontSelectOptions = fontOptions();

  const fitOptions: { value: CollageSettings["photoFit"]; label: string }[] = [
    { value: "cover", label: t("Isi penuh", "Cover") },
    { value: "contain", label: t("Muat utuh", "Contain") },
  ];

  const alignOptions: { value: CollageTextAlign; label: string }[] = [
    { value: "left", label: t("Kiri", "Left") },
    { value: "center", label: t("Tengah", "Center") },
    { value: "right", label: t("Kanan", "Right") },
  ];

  const frameStyleOptions = COLLAGE_FRAME_STYLES.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
  }));
  const frameStyleItem =
    COLLAGE_FRAME_STYLES.find((item) => item.id === settings.frameStyle) ??
    COLLAGE_FRAME_STYLES[0];
  const frameStyleLabel = t(frameStyleItem.label, frameStyleItem.labelEn);

  const photoFilterOptions = COLLAGE_PHOTO_FILTERS.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
  }));
  const photoFilterItem =
    COLLAGE_PHOTO_FILTERS.find((item) => item.id === settings.photoFilter) ??
    COLLAGE_PHOTO_FILTERS[0];
  const photoFilterLabel = t(photoFilterItem.label, photoFilterItem.labelEn);

  const summaryItems = [
    {
      label: t("Tata letak", "Layout"),
      value: `${grid.cols} × ${grid.rows}`,
    },
    {
      label: t("Kanvas", "Canvas"),
      value: `${formatCount(output.width)} x ${formatCount(output.height)}`,
    },
    { label: t("Tema", "Theme"), value: themeLabel },
    ...(settings.frameStyle !== "none"
      ? [{ label: t("Bingkai", "Frame"), value: frameStyleLabel }]
      : []),
    ...(settings.photoFilter !== "none"
      ? [{ label: t("Filter foto", "Photo filter"), value: photoFilterLabel }]
      : []),
    {
      label: t("Foto", "Photos"),
      value: t(
        `${usedFiles.length} dari ${files.length}`,
        `${usedFiles.length} of ${files.length}`,
      ),
    },
    { label: t("Format", "Format"), value: settings.format.toUpperCase() },
  ];

  const disabled = !canProcess;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                multiple
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={files.length > 0}
                icon="image"
                title={
                  files.length > 0
                    ? t("Tambah foto lain", "Add more photos")
                    : t("Tarik foto ke sini", "Drop photos here")
                }
                hint={t(
                  "JPG, PNG, atau WebP. Hingga 16 foto untuk kolase atau photostrip.",
                  "JPG, PNG, or WebP. Up to 16 photos for a collage or photostrip.",
                )}
                buttonLabel={
                  files.length > 0
                    ? t("Tambah foto", "Add photos")
                    : t("Pilih foto", "Select photos")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={picker.errors}
                  onDismiss={picker.clearErrors}
                />
              </div>

              {overBatch ? (
                <div className="mt-4">
                  <Alert
                    tone="warning"
                    title={t(
                      "Total foto terlalu besar",
                      "Total photo size too large",
                    )}
                  >
                    {t(
                      "Total foto melewati batas 200 MB sekali proses. Hapus beberapa foto lalu buat kolase dalam beberapa kelompok.",
                      "Total photo size exceeds the 200 MB per-run limit. Remove some photos and make the collage in smaller batches.",
                    )}
                  </Alert>
                </div>
              ) : null}

              {files.length > 0 ? (
                <>
                  <div className="mt-5">
                    <FileList
                      files={files}
                      label={t("Foto terpilih", "Selected photos")}
                      onRemove={handleRemove}
                      onMove={handleMove}
                      disabled={processing}
                    />
                  </div>
                  {files.length > cellCount ? (
                    <div className="mt-3">
                      <Alert
                        tone="info"
                        title={t(
                          "Sebagian foto tidak dipakai",
                          "Some photos are unused",
                        )}
                      >
                        {t(
                          `Grid ${grid.cols} × ${grid.rows} memuat ${cellCount} foto. ${files.length - cellCount} foto terakhir tidak ikut diproses.`,
                          `A ${grid.cols} × ${grid.rows} grid holds ${cellCount} photos. The last ${files.length - cellCount} photos are skipped.`,
                        )}
                      </Alert>
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Images
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t(
                    "Pilih beberapa foto, lalu atur urutan, grid, tema, dan teks di panel pengaturan.",
                    "Select several photos, then set the order, grid, theme, and text in the settings panel.",
                  )}
                </p>
              )}
            </div>

            {files.length > 0 ? (
              <div
                data-workbench-preview
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t("Pratinjau kolase", "Collage preview")}
                  </h3>
                  <span className="num text-[11px] text-paper-600">
                    {formatCount(output.width)} x {formatCount(output.height)} px
                  </span>
                </div>
                <div className="mx-auto mt-4" style={{ maxWidth: cssWidth }}>
                  <canvas
                    ref={canvasRef}
                    aria-label={t(
                      "Pratinjau kolase foto",
                      "Photo collage preview",
                    )}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                  />
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {t(
                    "Pratinjau mengikuti grid, tema, bingkai, teks, dan penyesuaian tiap foto.",
                    "The preview follows the grid, theme, frames, text, and per-photo adjustments.",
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
                    "Foto disusun ke kanvas sesuai grid, tema, dan penyesuaian tiap foto. Foto asli tidak diubah.",
                    "Photos are arranged on the canvas using the grid, theme, and per-photo adjustments. Original photos are untouched.",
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
              <Fieldset legend={t("Tata letak grid", "Grid layout")}>
                <RadioChips
                  name="collage-layout"
                  label={t("Tata letak grid", "Grid layout")}
                  value={settings.layoutId}
                  options={layoutOptions}
                  onChange={(value) =>
                    update({ layoutId: value as CollageLayoutId })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.layoutId === "custom" ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field
                    id="collage-cols"
                    label={t("Kolom", "Columns")}
                    error={gridError}
                  >
                    <TextInput
                      id="collage-cols"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={COLLAGE_MAX_GRID}
                      step={1}
                      value={settings.cols}
                      onChange={(event) =>
                        update({ cols: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!gridValid || undefined}
                    />
                  </Field>
                  <Field id="collage-rows" label={t("Baris", "Rows")}>
                    <TextInput
                      id="collage-rows"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={COLLAGE_MAX_GRID}
                      step={1}
                      value={settings.rows}
                      onChange={(event) =>
                        update({ rows: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!gridValid || undefined}
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Pilih Kustom untuk mengatur kolom dan baris sendiri, maksimal 16 sel.",
                    "Choose Custom to set your own columns and rows, up to 16 cells.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Ukuran kanvas", "Canvas size")}>
                <RadioChips
                  name="collage-canvas"
                  label={t("Ukuran kanvas", "Canvas size")}
                  value={settings.canvasId}
                  options={canvasOptions}
                  onChange={(value) =>
                    update({
                      canvasId: value as CollageSettings["canvasId"],
                    })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.canvasId === "custom" ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field
                    id="collage-custom-width"
                    label={t("Lebar (px)", "Width (px)")}
                    error={canvasError}
                  >
                    <TextInput
                      id="collage-custom-width"
                      type="number"
                      inputMode="numeric"
                      min={COLLAGE_MIN_SIZE}
                      max={COLLAGE_MAX_SIZE}
                      step={1}
                      value={settings.customWidth}
                      onChange={(event) =>
                        update({ customWidth: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!canvasValid || undefined}
                    />
                  </Field>
                  <Field
                    id="collage-custom-height"
                    label={t("Tinggi (px)", "Height (px)")}
                  >
                    <TextInput
                      id="collage-custom-height"
                      type="number"
                      inputMode="numeric"
                      min={COLLAGE_MIN_SIZE}
                      max={COLLAGE_MAX_SIZE}
                      step={1}
                      value={settings.customHeight}
                      onChange={(event) =>
                        update({ customHeight: Number(event.target.value) })
                      }
                      disabled={processing}
                      aria-invalid={!canvasValid || undefined}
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
            </AsideBlock>

            <AsideBlock>
              <div className="mb-2 text-sm font-medium text-paper-900">
                {t("Tema", "Theme")}
              </div>
              <ThemeSwatches
                name="collage-theme"
                label={t("Tema kolase", "Collage theme")}
                value={settings.themeId}
                options={themeSwatches}
                onChange={(value) =>
                  update({ themeId: value as CollageThemeId })
                }
                disabled={processing}
              />

              <div className="mt-4">
                <Field
                  id="collage-pattern"
                  label={t("Pola latar", "Background pattern")}
                >
                  <SelectInput
                    id="collage-pattern"
                    value={settings.patternId}
                    onChange={(event) =>
                      update({
                        patternId: event.target
                          .value as CollageSettings["patternId"],
                      })
                    }
                    disabled={processing}
                  >
                    {patternSelectOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
              </div>

              <div className="mt-4 space-y-4">
                <ColorControl
                  id="collage-bg"
                  label={t("Warna latar", "Background color")}
                  value={resolved.bg}
                  onChange={(value) => update({ bgColor: value })}
                  disabled={processing}
                  hint={
                    settings.bgColor
                      ? t("Menimpa warna tema.", "Overrides the theme color.")
                      : t("Mengikuti tema.", "Following the theme.")
                  }
                />
                <ColorControl
                  id="collage-accent"
                  label={t("Warna aksen", "Accent color")}
                  value={resolved.accent}
                  onChange={(value) => update({ accentColor: value })}
                  disabled={processing}
                  hint={
                    settings.accentColor
                      ? t("Menimpa warna tema.", "Overrides the theme color.")
                      : t("Mengikuti tema.", "Following the theme.")
                  }
                />
                <ColorControl
                  id="collage-text"
                  label={t("Warna teks", "Text color")}
                  value={resolved.ink}
                  onChange={(value) => update({ textColor: value })}
                  disabled={processing}
                  hint={
                    settings.textColor
                      ? t("Menimpa warna tema.", "Overrides the theme color.")
                      : t("Mengikuti tema.", "Following the theme.")
                  }
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    update({
                      bgColor: null,
                      accentColor: null,
                      textColor: null,
                    })
                  }
                  disabled={processing || !hasColorOverride}
                  icon={
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  }
                >
                  {t("Kembalikan ke tema", "Reset to theme")}
                </Button>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Bingkai photo booth", "Photo booth frame")}
                hint={t(
                  "Bingkai dekoratif di sekeliling kolase. Pilih Photobooth untuk kartu putih ala studio foto atau Strip film untuk efek negatif.",
                  "A decorative frame around the collage. Pick Photobooth for a white studio-style card or Film strip for a negative look.",
                )}
              >
                <RadioChips
                  name="collage-frame-style"
                  label={t("Bingkai photo booth", "Photo booth frame")}
                  value={settings.frameStyle}
                  options={frameStyleOptions}
                  onChange={(value) =>
                    update({ frameStyle: value as CollageFrameStyle })
                  }
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <ColorControl
                  id="collage-frame-color"
                  label={t("Warna bingkai photo booth", "Photo booth frame color")}
                  value={settings.frameColor}
                  onChange={(value) => update({ frameColor: value })}
                  disabled={processing || settings.frameStyle !== "photobooth"}
                  hint={
                    settings.frameStyle === "photobooth"
                      ? undefined
                      : t(
                          "Pilih bingkai Photobooth untuk mengatur warnanya. Strip film memakai warna gelap tetap.",
                          "Pick the Photobooth frame to change its color. Film strip uses a fixed dark color.",
                        )
                  }
                />
              </div>

              <div className="mt-4">
                <Fieldset
                  legend={t("Filter foto", "Photo filter")}
                  hint={t(
                    "Warna dan tone foto berubah tanpa mengubah file asli.",
                    "Photo colors and tones change without altering the original file.",
                  )}
                >
                  <RadioChips
                    name="collage-photo-filter"
                    label={t("Filter foto", "Photo filter")}
                    value={settings.photoFilter}
                    options={photoFilterOptions}
                    onChange={(value) =>
                      update({ photoFilter: value as CollagePhotoFilter })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              <div className="space-y-4">
                <RangeField
                  id="collage-padding"
                  label={t(
                    `Padding, ${settings.padding} px`,
                    `Padding, ${settings.padding} px`,
                  )}
                  value={settings.padding}
                  min={0}
                  max={160}
                  step={2}
                  onChange={(value) => update({ padding: value })}
                  disabled={processing}
                />
                <RangeField
                  id="collage-gap"
                  label={t(
                    `Jarak antar foto, ${settings.gap} px`,
                    `Gap between photos, ${settings.gap} px`,
                  )}
                  value={settings.gap}
                  min={0}
                  max={80}
                  step={1}
                  onChange={(value) => update({ gap: value })}
                  disabled={processing}
                />
                <RangeField
                  id="collage-radius"
                  label={t(
                    `Sudut foto, ${settings.radius} px`,
                    `Photo corner radius, ${settings.radius} px`,
                  )}
                  value={settings.radius}
                  min={0}
                  max={96}
                  step={1}
                  onChange={(value) => update({ radius: value })}
                  disabled={processing}
                />
                <RangeField
                  id="collage-border"
                  label={t(
                    `Bingkai foto, ${settings.photoBorder} px`,
                    `Photo border, ${settings.photoBorder} px`,
                  )}
                  value={settings.photoBorder}
                  min={0}
                  max={48}
                  step={1}
                  onChange={(value) => update({ photoBorder: value })}
                  disabled={processing}
                />
              </div>

              <div className="mt-4">
                <ColorControl
                  id="collage-border-color"
                  label={t("Warna bingkai foto", "Photo border color")}
                  value={settings.photoBorderColor}
                  onChange={(value) => update({ photoBorderColor: value })}
                  disabled={processing || settings.photoBorder === 0}
                  hint={
                    settings.photoBorder === 0
                      ? t(
                          "Naikkan bingkai foto untuk mengatur warnanya.",
                          "Raise the photo border to use this color.",
                        )
                      : undefined
                  }
                />
              </div>

              <div className="mt-4">
                <Fieldset legend={t("Posisi foto", "Photo fit")}>
                  <RadioChips
                    name="collage-fit"
                    label={t("Posisi foto", "Photo fit")}
                    value={settings.photoFit}
                    options={fitOptions}
                    onChange={(value) =>
                      update({
                        photoFit: value as CollageSettings["photoFit"],
                      })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-2">
                <CheckField
                  id="collage-shadow"
                  label={t("Bayangan di bawah foto", "Shadow under photos")}
                  checked={settings.shadow}
                  onChange={(checked) => update({ shadow: checked })}
                  disabled={processing}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              {files.length > 0 ? (
                <>
                  <Field
                    id="collage-photo-select"
                    label={t(
                      "Pilih foto untuk diatur",
                      "Choose a photo to adjust",
                    )}
                  >
                    <SelectInput
                      id="collage-photo-select"
                      value={activePhotoId}
                      onChange={(event) =>
                        setSelectedPhotoId(event.target.value)
                      }
                      disabled={processing}
                    >
                      {files.map((file, index) => (
                        <option key={file.id} value={file.id}>
                          {`${index + 1}. ${file.name}`}
                        </option>
                      ))}
                    </SelectInput>
                  </Field>

                  <div className="mt-4 space-y-4">
                    <RangeField
                      id="collage-photo-zoom"
                      label={t(
                        `Zoom foto, ${activeAdjustment.zoom.toFixed(2)}x`,
                        `Photo zoom, ${activeAdjustment.zoom.toFixed(2)}x`,
                      )}
                      value={activeAdjustment.zoom}
                      min={1}
                      max={3}
                      step={0.05}
                      onChange={(value) => updateAdjustment({ zoom: value })}
                      disabled={processing || !activePhotoId}
                    />
                    <RangeField
                      id="collage-photo-x"
                      label={t(
                        "Posisi horizontal foto",
                        "Photo horizontal position",
                      )}
                      hint={t(
                        "0% ke kiri, 100% ke kanan.",
                        "0% left, 100% right.",
                      )}
                      value={activeAdjustment.offsetX}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(value) => updateAdjustment({ offsetX: value })}
                      disabled={processing || !activePhotoId}
                    />
                    <RangeField
                      id="collage-photo-y"
                      label={t(
                        "Posisi vertikal foto",
                        "Photo vertical position",
                      )}
                      hint={t(
                        "0% ke atas, 100% ke bawah.",
                        "0% top, 100% bottom.",
                      )}
                      value={activeAdjustment.offsetY}
                      min={0}
                      max={100}
                      step={1}
                      onChange={(value) => updateAdjustment({ offsetY: value })}
                      disabled={processing || !activePhotoId}
                    />
                  </div>

                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={resetAdjustment}
                    disabled={processing || !activePhotoId}
                    icon={
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    }
                    className="mt-3"
                  >
                    {t("Atur ulang foto ini", "Reset this photo")}
                  </Button>
                </>
              ) : (
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Tambahkan foto untuk mengatur zoom dan posisi tiap foto.",
                    "Add photos to adjust zoom and position for each photo.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              <Field id="collage-title" label={t("Judul (opsional)", "Title (optional)")}>
                <TextInput
                  id="collage-title"
                  type="text"
                  value={settings.title}
                  onChange={(event) => update({ title: event.target.value })}
                  disabled={processing}
                  placeholder={t(
                    "Contoh: Liburan Bersama",
                    "Example: Holiday Together",
                  )}
                />
              </Field>

              <div className="mt-4">
                <Field
                  id="collage-caption"
                  label={t("Nama / keterangan", "Name / caption")}
                >
                  <TextInput
                    id="collage-caption"
                    type="text"
                    value={settings.caption}
                    onChange={(event) =>
                      update({ caption: event.target.value })
                    }
                    disabled={processing}
                    placeholder={t("Contoh: Nama Kamu", "Example: Your Name")}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  id="collage-date"
                  label={t("Tanggal (opsional)", "Date (optional)")}
                >
                  <TextInput
                    id="collage-date"
                    type="text"
                    value={settings.date}
                    onChange={(event) => update({ date: event.target.value })}
                    disabled={processing}
                    placeholder={t("Contoh: 2026", "Example: 2026")}
                  />
                </Field>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Field id="collage-title-font" label={t("Font judul", "Title font")}>
                  <SelectInput
                    id="collage-title-font"
                    value={settings.titleFont}
                    onChange={(event) =>
                      update({
                        titleFont: event.target.value as CreativeFontId,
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
                <Field
                  id="collage-caption-font"
                  label={t("Font nama", "Caption font")}
                >
                  <SelectInput
                    id="collage-caption-font"
                    value={settings.captionFont}
                    onChange={(event) =>
                      update({
                        captionFont: event.target.value as CreativeFontId,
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
                <Field id="collage-date-font" label={t("Font tanggal", "Date font")}>
                  <SelectInput
                    id="collage-date-font"
                    value={settings.dateFont}
                    onChange={(event) =>
                      update({
                        dateFont: event.target.value as CreativeFontId,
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

              <div className="mt-4 space-y-4">
                <RangeField
                  id="collage-title-size"
                  label={t(
                    `Ukuran judul, ${settings.titleSize} px`,
                    `Title size, ${settings.titleSize} px`,
                  )}
                  value={settings.titleSize}
                  min={20}
                  max={160}
                  step={2}
                  onChange={(value) => update({ titleSize: value })}
                  disabled={processing}
                />
                <RangeField
                  id="collage-caption-size"
                  label={t(
                    `Ukuran nama, ${settings.captionSize} px`,
                    `Caption size, ${settings.captionSize} px`,
                  )}
                  value={settings.captionSize}
                  min={16}
                  max={96}
                  step={1}
                  onChange={(value) => update({ captionSize: value })}
                  disabled={processing}
                />
                <RangeField
                  id="collage-date-size"
                  label={t(
                    `Ukuran tanggal, ${settings.dateSize} px`,
                    `Date size, ${settings.dateSize} px`,
                  )}
                  value={settings.dateSize}
                  min={12}
                  max={64}
                  step={1}
                  onChange={(value) => update({ dateSize: value })}
                  disabled={processing}
                />
              </div>

              <div className="mt-4">
                <Fieldset legend={t("Perataan teks", "Text alignment")}>
                  <RadioChips
                    name="collage-align"
                    label={t("Perataan teks", "Text alignment")}
                    value={settings.textAlign}
                    options={alignOptions}
                    onChange={(value) =>
                      update({ textAlign: value as CollageTextAlign })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-2">
                <CheckField
                  id="collage-uppercase"
                  label={t("Huruf kapital semua", "Uppercase text")}
                  checked={settings.uppercase}
                  onChange={(checked) => update({ uppercase: checked })}
                  disabled={processing}
                />
                <CheckField
                  id="collage-title-accent"
                  label={t("Garis aksen di bawah judul", "Accent rule under title")}
                  checked={settings.titleAccent}
                  onChange={(checked) => update({ titleAccent: checked })}
                  disabled={processing}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format hasil", "Output format")}>
                <RadioChips
                  name="collage-format"
                  label={t("Format hasil", "Output format")}
                  value={settings.format}
                  options={[
                    { value: "png", label: "PNG" },
                    { value: "jpeg", label: "JPG" },
                  ]}
                  onChange={(value) =>
                    update({ format: value as CollageSettings["format"] })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.format === "jpeg" ? (
                <div className="mt-4">
                  <RangeField
                    id="collage-quality"
                    label={t(
                      `Kualitas, ${Math.round(settings.quality * 100)}%`,
                      `Quality, ${Math.round(settings.quality * 100)}%`,
                    )}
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
                    "PNG menyimpan gambar tanpa kompresi lossy.",
                    "PNG saves the image without lossy compression.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membuat kolase", "Making collage")}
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
                  {t("Buat kolase", "Make collage")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu foto untuk mulai membuat kolase.",
                    "Select at least one photo to start making a collage.",
                  )}
                </WorkbenchNote>
              ) : !gridValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki kolom dan baris kustom terlebih dahulu.",
                    "Fix the custom columns and rows first.",
                  )}
                </WorkbenchNote>
              ) : !canvasValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki ukuran kanvas kustom terlebih dahulu.",
                    "Fix the custom canvas size first.",
                  )}
                </WorkbenchNote>
              ) : overBatch ? (
                <WorkbenchNote>
                  {t(
                    "Total foto melewati 200 MB. Kurangi jumlah foto terlebih dahulu.",
                    "Total photo size exceeds 200 MB. Remove some photos first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Foto asli tidak diubah. Hasil bisa diunduh sebagai PNG atau JPG.",
                    "Original photos are untouched. The result can be downloaded as PNG or JPG.",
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
                      "Foto dan pengaturan tetap ada dan bisa diproses ulang.",
                      "Your photos and settings are still here and can be processed again.",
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
          countLabel={
            files.length > 0
              ? `${formatCount(usedFiles.length)} ${t("foto", "photos")} / ${grid.cols} × ${grid.rows} / ${formatCount(output.width)} x ${formatCount(output.height)} px`
              : `${grid.cols} × ${grid.rows} / ${formatCount(output.width)} x ${formatCount(output.height)} px`
          }
          buttonLabel={t("Buat kolase", "Make collage")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
