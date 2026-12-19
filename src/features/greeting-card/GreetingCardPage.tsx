import { Info, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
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
  controlClass,
  Field,
  Fieldset,
  RadioChips,
  SelectInput,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useCreativeFonts } from "../../hooks/useCreativeFonts";
import { useFileImage } from "../../hooks/useFileImages";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { fontOptions, patternOptions, type CreativeFontId } from "../../lib/image/creative";
import {
  drawGreetingCanvas,
  GREETING_ASPECTS,
  GREETING_BORDERS,
  GREETING_MAX_SIZE,
  GREETING_MIN_SIZE,
  GREETING_THEMES,
  greetingOutputSize,
  renderGreeting,
  resolveGreetingTheme,
  type GreetingAlign,
  type GreetingAspectId,
  type GreetingBorderId,
  type GreetingSettings,
  type GreetingThemeId,
} from "../../lib/image/greeting";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

const STORAGE_KEY = "utilo:greeting:settings";

function createDefaults(locale: "id" | "en"): GreetingSettings {
  const english = locale === "en";
  return {
    themeId: "elegant",
    patternId: "theme",
    aspectId: "square",
    customWidth: 1080,
    customHeight: 1080,
    label: english ? "Greeting Card" : "Kartu Ucapan",
    title: english ? "Happy Birthday" : "Selamat Ulang Tahun",
    body: english
      ? "May your new year be filled with health, happiness, and blessings alongside the people you love."
      : "Semoga tahun barumu dipenuhi kesehatan, kebahagiaan, dan keberkahan bersama orang-orang tercinta.",
    footer: english ? "With love, Family" : "Dengan cinta, Keluarga",
    titleFont: "serif",
    bodyFont: "sans",
    labelSize: 26,
    titleSize: 88,
    bodySize: 36,
    footerSize: 24,
    align: "center",
    uppercase: false,
    showQuote: true,
    padding: 90,
    bgColor: null,
    accentColor: null,
    textColor: null,
    borderId: "double",
    photoDim: 55,
    format: "png",
    quality: 0.9,
  };
}

export function GreetingCardPage() {
  const { locale, t } = useLocale();
  const tool = getTool("greeting-card", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();
  const fontsReady = useCreativeFonts();

  const [stored, setStored] = useStoredState<Partial<GreetingSettings>>(
    STORAGE_KEY,
    createDefaults(locale),
  );
  const settings = useMemo<GreetingSettings>(
    () => ({ ...createDefaults(locale), ...stored }),
    [locale, stored],
  );

  const photoFile = picker.files[0] ?? null;
  const photoImage = useFileImage(photoFile?.file ?? null);
  const processing = job.isProcessing;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const output = greetingOutputSize(settings);
  const cssScale = Math.min(440 / output.width, 580 / output.height);
  const cssWidth = Math.max(1, Math.round(output.width * cssScale));

  const customSizeValid =
    settings.aspectId !== "custom" ||
    (Number.isFinite(settings.customWidth) &&
      Number.isFinite(settings.customHeight) &&
      settings.customWidth >= GREETING_MIN_SIZE &&
      settings.customWidth <= GREETING_MAX_SIZE &&
      settings.customHeight >= GREETING_MIN_SIZE &&
      settings.customHeight <= GREETING_MAX_SIZE);
  const customSizeError = customSizeValid
    ? undefined
    : t(
        `Lebar dan tinggi harus ${GREETING_MIN_SIZE}–${GREETING_MAX_SIZE} px.`,
        `Width and height must be ${GREETING_MIN_SIZE}–${GREETING_MAX_SIZE} px.`,
      );

  const resolved = resolveGreetingTheme(settings);
  const theme = GREETING_THEMES.find((item) => item.id === settings.themeId) ?? GREETING_THEMES[0];
  const themeLabel = t(theme.label, theme.labelEn);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function update(patch: Partial<GreetingSettings>) {
    invalidate();
    setStored({ ...settings, ...patch });
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = output.width;
    const height = output.height;
    const dpr =
      typeof window !== "undefined"
        ? Math.min(2, window.devicePixelRatio || 1)
        : 1;
    const scale = Math.min(440 / width, 580 / height) * dpr;
    const pixelW = Math.max(1, Math.round(width * scale));
    const pixelH = Math.max(1, Math.round(height * scale));
    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(pixelW / width, 0, 0, pixelH / height, 0, 0);
    drawGreetingCanvas(ctx, {
      width,
      height,
      settings,
      photo: photoImage
        ? {
            image: photoImage,
            width: photoImage.naturalWidth,
            height: photoImage.naturalHeight,
          }
        : null,
    });
  }, [settings, photoImage, fontsReady, output.width, output.height]);

  async function handleAddPhoto(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleProcess() {
    if (processing || !customSizeValid) return;
    const photo = photoFile;
    const current = settings;

    void job.run(async (signal, report) => {
      const result = await renderGreeting(
        photo?.file ?? null,
        current,
        signal,
        report,
      );
      return {
        name: sanitizeFileName(
          `${photo ? baseName(photo.name) : t("kartu", "card")}-kartu.${result.extension}`,
        ),
        blob: result.blob,
        beforeBytes: photo?.size,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
          `${formatCount(result.width)} x ${formatCount(result.height)} px (${result.extension.toUpperCase()}).`,
        ),
      } satisfies ResultFile;
    });
  }

  const themeSwatches = GREETING_THEMES.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
    bg: item.bg,
    accent: item.accent,
  }));

  const aspectOptions = GREETING_ASPECTS.map((aspect) => ({
    value: aspect.id,
    label: aspect.id === "custom" ? t("Kustom", "Custom") : aspect.label,
  }));

  const borderOptions = GREETING_BORDERS.map((border) => ({
    value: border.id,
    label: t(border.label, border.labelEn),
  }));

  const patternSelectOptions = [
    { value: "theme", label: t("Ikut tema", "Follow theme") },
    ...patternOptions(),
  ];

  const fontSelectOptions = fontOptions();

  const alignOptions: { value: GreetingAlign; label: string }[] = [
    { value: "left", label: t("Kiri", "Left") },
    { value: "center", label: t("Tengah", "Center") },
    { value: "right", label: t("Kanan", "Right") },
  ];

  const hasColorOverride = Boolean(
    settings.bgColor || settings.accentColor || settings.textColor,
  );

  const summaryItems = [
    { label: t("Tema", "Theme"), value: themeLabel },
    {
      label: t("Rasio", "Ratio"),
      value: `${formatCount(output.width)} x ${formatCount(output.height)}`,
    },
    {
      label: t("Bingkai", "Border"),
      value: t(
        GREETING_BORDERS.find((border) => border.id === settings.borderId)?.label ?? "Tanpa bingkai",
        GREETING_BORDERS.find((border) => border.id === settings.borderId)?.labelEn ?? "No border",
      ),
    },
    {
      label: t("Foto latar", "Background photo"),
      value: photoFile ? photoFile.name : t("Tanpa foto", "No photo"),
      title: photoFile?.name,
    },
    { label: t("Format", "Format"), value: settings.format.toUpperCase() },
  ];

  const disabled = processing || !customSizeValid;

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
                    ? t("Ganti foto latar", "Replace background photo")
                    : t(
                        "Tambah foto latar (opsional)",
                        "Add a background photo (optional)",
                      )
                }
                hint={
                  photoFile
                    ? t(
                        "Pilih file lain untuk mengganti foto latar.",
                        "Choose another file to replace the background photo.",
                      )
                    : t(
                        "JPG, PNG, atau WebP. Kartu tetap bisa dibuat tanpa foto.",
                        "JPG, PNG, or WebP. The card still works without a photo.",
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
                    label={t("Foto latar terpilih", "Selected background photo")}
                    onRemove={(id) => {
                      job.reset();
                      picker.removeFile(id);
                    }}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Tanpa foto, kartu memakai latar pola dan warna tema yang dipilih.",
                    "Without a photo, the card uses the selected theme's pattern and colors.",
                  )}
                </p>
              )}
            </div>

            <div
              data-workbench-preview
              className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium text-paper-900">
                  {t("Pratinjau kartu", "Card preview")}
                </h3>
                <span className="num text-[11px] text-paper-600">
                  {formatCount(output.width)} x {formatCount(output.height)} px
                </span>
              </div>
              <div className="mx-auto mt-4" style={{ maxWidth: cssWidth }}>
                <canvas
                  ref={canvasRef}
                  aria-label={t("Pratinjau kartu ucapan", "Greeting card preview")}
                  className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                />
              </div>
              <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                {t(
                  "Teks, warna, pola, dan foto di pratinjau sama dengan hasil unduhan.",
                  "Text, colors, pattern, and photo in the preview match the downloaded result.",
                )}
              </p>
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Teks, pola, dan foto dirender sesuai tema, rasio, dan format unduhan yang dipilih.",
                    "Text, pattern, and photo are rendered to match the chosen theme, ratio, and download format.",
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
              <div className="mb-2 text-sm font-medium text-paper-900">
                {t("Tema", "Theme")}
              </div>
              <ThemeSwatches
                name="greeting-theme"
                label={t("Tema kartu", "Card theme")}
                value={settings.themeId}
                options={themeSwatches}
                onChange={(value) =>
                  update({ themeId: value as GreetingThemeId })
                }
                disabled={processing}
              />

              <div className="mt-4">
                <Field id="greeting-pattern" label={t("Pola latar", "Background pattern")}>
                  <SelectInput
                    id="greeting-pattern"
                    value={settings.patternId}
                    onChange={(event) =>
                      update({
                        patternId: event.target
                          .value as GreetingSettings["patternId"],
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
                  id="greeting-bg"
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
                  id="greeting-accent"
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
                  id="greeting-text"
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
                  icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {t("Kembalikan ke tema", "Reset to theme")}
                </Button>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Rasio kartu", "Card ratio")}>
                <RadioChips
                  name="greeting-aspect"
                  label={t("Rasio kartu", "Card ratio")}
                  value={settings.aspectId}
                  options={aspectOptions}
                  onChange={(value) =>
                    update({ aspectId: value as GreetingAspectId })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.aspectId === "custom" ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field
                    id="greeting-custom-width"
                    label={t("Lebar (px)", "Width (px)")}
                    error={customSizeError}
                  >
                    <TextInput
                      id="greeting-custom-width"
                      type="number"
                      inputMode="numeric"
                      min={GREETING_MIN_SIZE}
                      max={GREETING_MAX_SIZE}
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
                    id="greeting-custom-height"
                    label={t("Tinggi (px)", "Height (px)")}
                  >
                    <TextInput
                      id="greeting-custom-height"
                      type="number"
                      inputMode="numeric"
                      min={GREETING_MIN_SIZE}
                      max={GREETING_MAX_SIZE}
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
              ) : null}

              <div className="mt-4">
                <Fieldset legend={t("Bingkai", "Border")}>
                  <RadioChips
                    name="greeting-border"
                    label={t("Bingkai kartu", "Card border")}
                    value={settings.borderId}
                    options={borderOptions}
                    onChange={(value) =>
                      update({ borderId: value as GreetingBorderId })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-4">
                <RangeField
                  id="greeting-padding"
                  label={t(`Padding, ${settings.padding} px`, `Padding, ${settings.padding} px`)}
                  value={settings.padding}
                  min={32}
                  max={220}
                  step={2}
                  onChange={(value) => update({ padding: value })}
                  disabled={processing}
                />
              </div>

              <div className="mt-4">
                <RangeField
                  id="greeting-photo-dim"
                  label={t(
                    `Peredup foto, ${settings.photoDim}%`,
                    `Photo dim, ${settings.photoDim}%`,
                  )}
                  hint={
                    photoFile
                      ? t(
                          "Semakin tinggi, semakin pudar foto latar terhadap warna tema.",
                          "Higher values fade the background photo toward the theme color.",
                        )
                      : t(
                          "Tambahkan foto latar di area unggah untuk memakai pengaturan ini.",
                          "Add a background photo in the upload area to use this setting.",
                        )
                  }
                  value={settings.photoDim}
                  min={0}
                  max={100}
                  step={1}
                  onChange={(value) => update({ photoDim: value })}
                  disabled={processing || !photoFile}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              <Field id="greeting-label" label={t("Label kecil", "Small label")}>
                <TextInput
                  id="greeting-label"
                  type="text"
                  value={settings.label}
                  onChange={(event) => update({ label: event.target.value })}
                  disabled={processing}
                  placeholder={t("Contoh: Kartu Ucapan", "Example: Greeting Card")}
                />
              </Field>

              <div className="mt-4">
                <Field id="greeting-title" label={t("Judul", "Title")}>
                  <TextInput
                    id="greeting-title"
                    type="text"
                    value={settings.title}
                    onChange={(event) => update({ title: event.target.value })}
                    disabled={processing}
                    placeholder={t("Contoh: Selamat Ulang Tahun", "Example: Happy Birthday")}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field id="greeting-body" label={t("Isi ucapan", "Message body")}>
                  <textarea
                    id="greeting-body"
                    rows={4}
                    value={settings.body}
                    onChange={(event) => update({ body: event.target.value })}
                    disabled={processing}
                    placeholder={t(
                      "Tulis ucapan atau kutipan di sini...",
                      "Write your greeting or quote here...",
                    )}
                    className={`${controlClass} resize-y py-2.5 leading-relaxed`}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field id="greeting-footer" label={t("Footer", "Footer")}>
                  <TextInput
                    id="greeting-footer"
                    type="text"
                    value={settings.footer}
                    onChange={(event) => update({ footer: event.target.value })}
                    disabled={processing}
                    placeholder={t("Contoh: Dengan cinta, Keluarga", "Example: With love, Family")}
                  />
                </Field>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Field id="greeting-title-font" label={t("Font judul", "Title font")}>
                  <SelectInput
                    id="greeting-title-font"
                    value={settings.titleFont}
                    onChange={(event) =>
                      update({ titleFont: event.target.value as CreativeFontId })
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
                <Field id="greeting-body-font" label={t("Font isi", "Body font")}>
                  <SelectInput
                    id="greeting-body-font"
                    value={settings.bodyFont}
                    onChange={(event) =>
                      update({ bodyFont: event.target.value as CreativeFontId })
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
                  id="greeting-label-size"
                  label={t(`Ukuran label, ${settings.labelSize} px`, `Label size, ${settings.labelSize} px`)}
                  value={settings.labelSize}
                  min={14}
                  max={48}
                  step={1}
                  onChange={(value) => update({ labelSize: value })}
                  disabled={processing}
                />
                <RangeField
                  id="greeting-title-size"
                  label={t(`Ukuran judul, ${settings.titleSize} px`, `Title size, ${settings.titleSize} px`)}
                  value={settings.titleSize}
                  min={36}
                  max={160}
                  step={2}
                  onChange={(value) => update({ titleSize: value })}
                  disabled={processing}
                />
                <RangeField
                  id="greeting-body-size"
                  label={t(`Ukuran isi, ${settings.bodySize} px`, `Body size, ${settings.bodySize} px`)}
                  value={settings.bodySize}
                  min={18}
                  max={64}
                  step={1}
                  onChange={(value) => update({ bodySize: value })}
                  disabled={processing}
                />
                <RangeField
                  id="greeting-footer-size"
                  label={t(`Ukuran footer, ${settings.footerSize} px`, `Footer size, ${settings.footerSize} px`)}
                  value={settings.footerSize}
                  min={12}
                  max={40}
                  step={1}
                  onChange={(value) => update({ footerSize: value })}
                  disabled={processing}
                />
              </div>

              <div className="mt-4">
                <Fieldset legend={t("Perataan teks", "Text alignment")}>
                  <RadioChips
                    name="greeting-align"
                    label={t("Perataan teks", "Text alignment")}
                    value={settings.align}
                    options={alignOptions}
                    onChange={(value) =>
                      update({ align: value as GreetingAlign })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-2">
                <CheckField
                  id="greeting-uppercase"
                  label={t("Huruf kapital semua", "Uppercase text")}
                  checked={settings.uppercase}
                  onChange={(checked) => update({ uppercase: checked })}
                  disabled={processing}
                />
                <CheckField
                  id="greeting-show-quote"
                  label={t("Tanda kutip besar", "Large quote mark")}
                  checked={settings.showQuote}
                  onChange={(checked) => update({ showQuote: checked })}
                  disabled={processing}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Format hasil", "Output format")}>
                <RadioChips
                  name="greeting-format"
                  label={t("Format hasil", "Output format")}
                  value={settings.format}
                  options={[
                    { value: "png", label: "PNG" },
                    { value: "jpeg", label: "JPG" },
                  ]}
                  onChange={(value) =>
                    update({ format: value as GreetingSettings["format"] })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.format === "jpeg" ? (
                <div className="mt-4">
                  <RangeField
                    id="greeting-quality"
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
                  label={t("Membuat kartu", "Making card")}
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
                  {t("Buat kartu", "Make card")}
                </Button>
              )}

              {!customSizeValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki ukuran kustom terlebih dahulu.",
                    "Fix the custom size first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "File asli tidak diubah. Kartu bisa diunduh sebagai PNG atau JPG.",
                    "Original files are untouched. Cards can be downloaded as PNG or JPG.",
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
                      "Pengaturan dan foto tetap ada dan bisa diproses ulang.",
                      "Your settings and photo are still here and can be processed again.",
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
          countLabel={`${themeLabel} / ${formatCount(output.width)} x ${formatCount(output.height)} px`}
          buttonLabel={t("Buat kartu", "Make card")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
