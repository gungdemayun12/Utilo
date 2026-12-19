import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Download,
  Images,
  Info,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckField } from "../../components/creative/CheckField";
import { ColorControl } from "../../components/creative/ColorControl";
import { Dropzone } from "../../components/files/Dropzone";
import { SizeDelta } from "../../components/files/SizeDelta";
import { ErrorAlerts } from "../../components/tools/ErrorAlerts";
import { JobProgress } from "../../components/tools/JobProgress";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  controlClass,
  Field,
  Fieldset,
  RadioChips,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useSourceImages } from "../../hooks/useFileImages";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { downloadBlob } from "../../lib/fs/download";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, providerName, sanitizeFileName } from "../../lib/format/names";
import {
  createAnimatedGif,
  drawGifFrame,
  drawGifMotionFrame,
  GIF_COLOR_OPTIONS,
  GIF_LOOPS,
  GIF_MAX_DELAY,
  GIF_MAX_FRAMES,
  GIF_MAX_SIDE,
  GIF_MIN_DELAY,
  GIF_MIN_SIDE,
  GIF_MOTIONS,
  GIF_MOTION_DELAY_DEFAULT,
  GIF_MOTION_DELAY_MAX,
  GIF_MOTION_DELAY_MIN,
  GIF_MOTION_FRAME_DEFAULT,
  GIF_MOTION_FRAME_MAX,
  GIF_MOTION_FRAME_MIN,
  GIF_SIZE_PRESETS,
  resolveGifDimensions,
  type GifColorCount,
  type GifFit,
  type GifLoopId,
  type GifMotionId,
  type GifSettings,
  type GifSizeId,
} from "../../lib/image/gif";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";
import { LIMITS } from "../../lib/validation/limits";

const STORAGE_KEY = "utilo:gif:settings";
const UNIFORM_KEY = "utilo:gif:uniform";
const UNIFORM_DELAY_KEY = "utilo:gif:uniform-delay";
const FRAME_DELAYS_KEY = "utilo:gif:frame-delays";

const DEFAULT_SETTINGS: GifSettings = {
  sizeId: "640",
  customWidth: 640,
  customHeight: 640,
  fit: "contain",
  bgColor: "#FFFFFF",
  colors: 256,
  loop: "forever",
  motion: "none",
  motionFrames: GIF_MOTION_FRAME_DEFAULT,
  motionDelay: GIF_MOTION_DELAY_DEFAULT,
};

const DEFAULT_DELAY = "500";

type GifJobResult = {
  file: ResultFile;
  width: number;
  height: number;
  frames: number;
};

function rawDelayFor(
  id: string,
  uniform: boolean,
  uniformDelay: string,
  frameDelays: Record<string, string>,
): string {
  if (uniform) return uniformDelay;
  return frameDelays[id] ?? uniformDelay;
}

function parseDelay(raw: string): number | null {
  if (!raw.trim()) return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  if (value < GIF_MIN_DELAY || value > GIF_MAX_DELAY) return null;
  return Math.round(value);
}

function GifResultCard({
  result,
  width,
  height,
  frames,
  onAgain,
  onClear,
}: {
  result: ResultFile;
  width: number;
  height: number;
  frames: number;
  onAgain: () => void;
  onClear: () => void;
}) {
  const { t } = useLocale();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const next = URL.createObjectURL(result.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [result.blob]);

  const before = result.beforeBytes ?? 0;
  const finalName = providerName(result.name);

  return (
    <section
      aria-labelledby="hasil-selesai"
      className="rounded-panel border border-paper-200 bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              id="hasil-selesai"
              tabIndex={-1}
              className="text-lg font-medium text-paper-900 focus:outline-none"
            >
              {t("Selesai", "Done")}
            </h2>
            <Badge tone="accent">
              {t(`${formatCount(frames)} frame`, `${formatCount(frames)} frames`)}
            </Badge>
          </div>
          <p className="mt-1 break-all text-sm text-paper-600" title={finalName}>
            {finalName}
          </p>
        </div>
        <span className="num rounded-[4px] border border-paper-200 bg-paper-50 px-2 py-1 text-[11px] text-paper-600">
          {formatBytes(result.afterBytes)}
        </span>
      </div>

      {before > 0 ? (
        <div className="mt-4">
          <SizeDelta before={before} after={result.afterBytes} />
        </div>
      ) : null}

      {result.note ? (
        <p className="mt-3 text-sm leading-relaxed text-paper-600">
          {result.note}
        </p>
      ) : null}

      {url ? (
        <div className="mt-5 flex justify-center rounded-card border border-paper-200 bg-paper-50 p-4">
          <img
            src={url}
            alt={t(
              `Pratinjau animasi GIF ${frames} frame`,
              `Animated GIF preview with ${frames} frames`,
            )}
            width={width}
            height={height}
            className="block h-auto max-h-[420px] w-auto max-w-full rounded-[4px] border border-paper-200 bg-surface"
          />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          onClick={() => downloadBlob(result.blob, result.name)}
          icon={<Download className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Unduh", "Download")}
        </Button>
        <Button
          variant="secondary"
          onClick={onAgain}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Proses lagi", "Process again")}
        </Button>
        <Button
          variant="ghost"
          onClick={onClear}
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Hapus hasil", "Clear result")}
        </Button>
      </div>
    </section>
  );
}

export function ImageToGifPage() {
  const { locale, t } = useLocale();
  const tool = getTool("image-to-gif", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: GIF_MAX_FRAMES,
    build,
  });
  const job = useJob<GifJobResult>();

  const [storedSettings, setStoredSettings] = useStoredState<
    Partial<GifSettings>
  >(STORAGE_KEY, DEFAULT_SETTINGS);
  const settings = useMemo<GifSettings>(
    () => ({ ...DEFAULT_SETTINGS, ...storedSettings }),
    [storedSettings],
  );
  const [uniform, setUniform] = useStoredState<boolean>(UNIFORM_KEY, true);
  const [uniformDelay, setUniformDelay] = useStoredState<string>(
    UNIFORM_DELAY_KEY,
    DEFAULT_DELAY,
  );
  const [frameDelays, setFrameDelays] = useStoredState<
    Record<string, string>
  >(FRAME_DELAYS_KEY, {});

  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [motionProgress, setMotionProgress] = useState(0);
  const motionProgressRef = useRef(0);
  motionProgressRef.current = motionProgress;

  const files = picker.files;
  const images = useSourceImages(files);
  const processing = job.isProcessing;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const activeIndex = files.length > 0 ? frameIndex % files.length : 0;
  const currentFile = files[activeIndex] ?? null;
  const firstFile = files[0] ?? null;
  const firstImage = firstFile ? images[firstFile.id] : undefined;
  const motionActive = files.length === 1 && settings.motion !== "none";
  const motionFrameCount = Math.round(
    Math.min(
      GIF_MOTION_FRAME_MAX,
      Math.max(
        GIF_MOTION_FRAME_MIN,
        Number.isFinite(settings.motionFrames)
          ? settings.motionFrames
          : GIF_MOTION_FRAME_DEFAULT,
      ),
    ),
  );
  const motionDelay = Math.round(
    Math.min(
      GIF_MOTION_DELAY_MAX,
      Math.max(
        GIF_MOTION_DELAY_MIN,
        Number.isFinite(settings.motionDelay)
          ? settings.motionDelay
          : GIF_MOTION_DELAY_DEFAULT,
      ),
    ),
  );
  const motionFrameIndex = motionActive
    ? Math.min(
        motionFrameCount - 1,
        Math.floor(motionProgress * motionFrameCount),
      )
    : 0;

  const output = useMemo(
    () =>
      resolveGifDimensions(
        settings,
        firstImage?.naturalWidth ?? firstFile?.width,
        firstImage?.naturalHeight ?? firstFile?.height,
      ),
    [settings, firstImage, firstFile],
  );

  const cssScale = Math.min(440 / output.width, 520 / output.height);
  const cssWidth = Math.max(1, Math.round(output.width * cssScale));

  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;

  const uniformDelayValue = parseDelay(uniformDelay);
  const uniformDelayValid = uniformDelayValue !== null;
  const delayError = t(
    `Durasi harus ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
    `Delay must be ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
  );

  const parsedDelays = files.map((file) =>
    parseDelay(rawDelayFor(file.id, uniform, uniformDelay, frameDelays)),
  );
  const delaysValid =
    files.length > 0
      ? uniform
        ? uniformDelayValid
        : parsedDelays.every((value) => value !== null)
      : uniformDelayValid;
  const totalDuration = motionActive
    ? motionFrameCount * motionDelay
    : parsedDelays.every((value): value is number => value !== null)
      ? parsedDelays.reduce((sum, value) => sum + value, 0)
      : null;

  const customSizeValid =
    settings.sizeId !== "custom" ||
    (Number.isFinite(settings.customWidth) &&
      Number.isFinite(settings.customHeight) &&
      settings.customWidth >= GIF_MIN_SIDE &&
      settings.customWidth <= GIF_MAX_SIDE &&
      settings.customHeight >= GIF_MIN_SIDE &&
      settings.customHeight <= GIF_MAX_SIDE);
  const customSizeError = customSizeValid
    ? undefined
    : t(
        `Lebar dan tinggi harus ${GIF_MIN_SIDE}–${GIF_MAX_SIDE} px.`,
        `Width and height must be ${GIF_MIN_SIDE}–${GIF_MAX_SIDE} px.`,
      );

  const currentRawDelay = currentFile
    ? rawDelayFor(currentFile.id, uniform, uniformDelay, frameDelays)
    : uniformDelay;
  const currentDelay = parseDelay(currentRawDelay) ?? 500;

  const canProcess =
    files.length > 0 &&
    customSizeValid &&
    (motionActive || delaysValid) &&
    !overBatch &&
    !processing;

  const loopItem =
    GIF_LOOPS.find((item) => item.id === settings.loop) ?? GIF_LOOPS[0];
  const loopLabel = t(loopItem.label, loopItem.labelEn);
  const motionItem =
    GIF_MOTIONS.find((item) => item.id === settings.motion) ?? GIF_MOTIONS[0];
  const motionLabel = t(motionItem.label, motionItem.labelEn);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function updateSettings(patch: Partial<GifSettings>) {
    invalidate();
    setStoredSettings({ ...settings, ...patch });
  }

  function updateFrameDelay(id: string, value: string) {
    invalidate();
    setFrameDelays({ ...frameDelays, [id]: value });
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
    const scale = Math.min(440 / width, 520 / height) * dpr;
    const pixelW = Math.max(1, Math.round(width * scale));
    const pixelH = Math.max(1, Math.round(height * scale));
    canvas.width = pixelW;
    canvas.height = pixelH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(pixelW / width, 0, 0, pixelH / height, 0, 0);
    ctx.fillStyle = settings.bgColor;
    ctx.fillRect(0, 0, width, height);
    if (!currentFile) return;
    const image = images[currentFile.id];
    if (!image) return;
    if (motionActive) {
      drawGifMotionFrame(
        ctx,
        image,
        image.naturalWidth,
        image.naturalHeight,
        width,
        height,
        settings,
        motionProgress,
      );
    } else {
      drawGifFrame(
        ctx,
        image,
        image.naturalWidth,
        image.naturalHeight,
        width,
        height,
        settings,
      );
    }
  }, [
    settings,
    currentFile,
    images,
    output.width,
    output.height,
    motionActive,
    motionProgress,
  ]);

  useEffect(() => {
    if (!playing || files.length <= 1 || !currentFile) return;
    const delay =
      parseDelay(
        rawDelayFor(currentFile.id, uniform, uniformDelay, frameDelays),
      ) ?? 500;
    const timer = window.setTimeout(() => {
      setFrameIndex((previous) => (previous + 1) % files.length);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, files, currentFile, uniform, uniformDelay, frameDelays]);

  useEffect(() => {
    setMotionProgress(0);
  }, [currentFile?.id, settings.motion, motionFrameCount]);

  useEffect(() => {
    if (!motionActive || !playing) return;
    const totalMs = Math.max(1, motionFrameCount * motionDelay);
    const startedAt =
      performance.now() - motionProgressRef.current * totalMs;
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = (now - startedAt) % totalMs;
      const stepIndex = Math.min(
        motionFrameCount - 1,
        Math.max(0, Math.floor(elapsed / motionDelay)),
      );
      setMotionProgress(stepIndex / motionFrameCount);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [motionActive, playing, motionFrameCount, motionDelay]);

  async function handleAdd(incoming: File[]) {
    job.reset();
    setFrameIndex(0);
    setPlaying(true);
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
    setFrameIndex(0);
    setPlaying(true);
    if (id in frameDelays) {
      const next = { ...frameDelays };
      delete next[id];
      setFrameDelays(next);
    }
  }

  function handleMove(id: string, direction: "up" | "down") {
    job.reset();
    picker.moveFile(id, direction);
    setFrameIndex(0);
  }

  function handleStep(direction: -1 | 1) {
    if (files.length === 0) return;
    setPlaying(false);
    setFrameIndex(
      (previous) =>
        (previous + direction + files.length) % files.length,
    );
  }

  function handleProcess() {
    if (!canProcess) return;
    const batch = files;
    const currentSettings = settings;
    const delaySnapshot = {
      uniform,
      uniformDelay,
      frameDelays,
    };
    const before = totalBytes(batch);
    const first = batch[0];

    void job.run(async (signal, report) => {
      const frames = batch.map((item) => ({
        file: item.file,
        delay:
          parseDelay(
            rawDelayFor(
              item.id,
              delaySnapshot.uniform,
              delaySnapshot.uniformDelay,
              delaySnapshot.frameDelays,
            ),
          ) ?? 500,
      }));
      const rendered = await createAnimatedGif(
        frames,
        currentSettings,
        signal,
        report,
      );
      const loop =
        GIF_LOOPS.find((item) => item.id === currentSettings.loop) ??
        GIF_LOOPS[0];
      const loopText = t(loop.label, loop.labelEn).toLowerCase();
      const motionNote =
        frames.length === 1 && currentSettings.motion !== "none"
          ? t(
              `, efek ${motionLabel.toLowerCase()}`,
              `, ${motionLabel.toLowerCase()} effect`,
            )
          : "";
      const note = t(
        `${formatCount(rendered.width)} x ${formatCount(rendered.height)} px, ${formatCount(rendered.frameCount)} frame${motionNote}, ${currentSettings.colors} warna, ${loopText}.`,
        `${formatCount(rendered.width)} x ${formatCount(rendered.height)} px, ${formatCount(rendered.frameCount)} frames${motionNote}, ${currentSettings.colors} colors, ${loopText}.`,
      );
      return {
        file: {
          name: sanitizeFileName(
            `${baseName(first?.name ?? t("animasi", "animation"))}-animasi.gif`,
          ),
          blob: rendered.blob,
          beforeBytes: before,
          afterBytes: rendered.blob.size,
          note,
        },
        width: rendered.width,
        height: rendered.height,
        frames: rendered.frameCount,
      } satisfies GifJobResult;
    });
  }

  const sizeOptions = GIF_SIZE_PRESETS.map((preset) => ({
    value: preset.id,
    label:
      preset.id === "custom"
        ? t("Kustom", "Custom")
        : t(preset.label, preset.labelEn),
  }));

  const fitOptions: { value: GifFit; label: string }[] = [
    { value: "contain", label: t("Muat utuh", "Contain") },
    { value: "cover", label: t("Isi penuh", "Cover") },
  ];

  const colorOptions = GIF_COLOR_OPTIONS.map((count) => ({
    value: String(count),
    label: String(count),
  }));

  const loopOptions = GIF_LOOPS.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
  }));

  const motionOptions = GIF_MOTIONS.map((item) => ({
    value: item.id,
    label: t(item.label, item.labelEn),
  }));

  const summaryItems = [
    {
      label: t("Frame", "Frames"),
      value: motionActive
        ? t(
            `${formatCount(motionFrameCount)} animasi`,
            `${formatCount(motionFrameCount)} animated`,
          )
        : `${formatCount(files.length)} / ${GIF_MAX_FRAMES}`,
    },
    {
      label: t("Ukuran", "Size"),
      value: `${formatCount(output.width)} x ${formatCount(output.height)} px`,
    },
    { label: t("Warna", "Colors"), value: `${settings.colors}` },
    { label: t("Loop", "Loop"), value: loopLabel },
    ...(motionActive
      ? [{ label: t("Efek gerak", "Motion"), value: motionLabel }]
      : []),
    {
      label: t("Durasi total", "Total duration"),
      value:
        totalDuration !== null && files.length > 0
          ? `${(totalDuration / 1000).toFixed(2)} s`
          : "-",
    },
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
                onFiles={(incoming) => void handleAdd(incoming)}
                disabled={processing}
                compact={files.length > 0}
                icon="image"
                title={
                  files.length > 0
                    ? t("Tambah gambar frame", "Add more frames")
                    : t("Tarik gambar ke sini", "Drop images here")
                }
                hint={t(
                  `JPG, PNG, atau WebP. Hingga ${GIF_MAX_FRAMES} gambar; urutan daftar menjadi urutan frame.`,
                  `JPG, PNG, or WebP. Up to ${GIF_MAX_FRAMES} images; list order becomes frame order.`,
                )}
                buttonLabel={
                  files.length > 0
                    ? t("Tambah gambar", "Add images")
                    : t("Pilih gambar", "Select images")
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
                      "Total gambar terlalu besar",
                      "Total image size too large",
                    )}
                  >
                    {t(
                      "Total gambar melewati batas 200 MB sekali proses. Hapus beberapa gambar lalu buat GIF dalam beberapa kelompok.",
                      "Total image size exceeds the 200 MB per-run limit. Remove some images and make the GIF in smaller groups.",
                    )}
                  </Alert>
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="mt-5">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-medium text-paper-900">
                      {t("Urutan frame", "Frame order")}
                    </h3>
                    <span className="num text-xs text-paper-600">
                      {t(`${files.length} frame`, `${files.length} frames`)} /{" "}
                      {formatBytes(total)}
                    </span>
                  </div>
                  {!delaysValid && !motionActive ? (
                    <p
                      id="gif-delay-error"
                      role="alert"
                      className="mb-2 text-xs text-danger-500"
                    >
                      {delayError}
                    </p>
                  ) : null}
                  <ul className="divide-y divide-paper-200 overflow-hidden rounded-card border border-paper-200 bg-surface">
                    {files.map((file, index) => {
                      const raw = rawDelayFor(
                        file.id,
                        uniform,
                        uniformDelay,
                        frameDelays,
                      );
                      const delayValue = parseDelay(raw);
                      const invalid = delayValue === null;
                      const active = index === activeIndex;
                      return (
                        <li
                          key={file.id}
                          className={
                            active
                              ? "bg-accent-50/60 px-3 py-2"
                              : "px-3 py-2 transition-colors duration-150 hover:bg-paper-100"
                          }
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setFrameIndex(index);
                                setPlaying(false);
                              }}
                              aria-label={t(
                                `Pratinjau frame ${index + 1}: ${file.name}`,
                                `Preview frame ${index + 1}: ${file.name}`,
                              )}
                              aria-pressed={active}
                              disabled={processing}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-control text-left disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px] border border-paper-200 bg-paper-100">
                                {file.previewUrl ? (
                                  <img
                                    src={file.previewUrl}
                                    alt=""
                                    width={40}
                                    height={40}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Images
                                    className="h-5 w-5 text-paper-500"
                                    aria-hidden="true"
                                  />
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span
                                  className="block truncate text-sm font-medium text-paper-900"
                                  title={file.name}
                                >
                                  {`${index + 1}. ${file.name}`}
                                </span>
                                <span className="num mt-0.5 block truncate text-[11px] text-paper-600">
                                  {file.width && file.height
                                    ? `${formatCount(file.width)} x ${formatCount(file.height)} px`
                                    : t("Gambar", "Image")}{" "}
                                  / {formatBytes(file.size)} /{" "}
                                  {delayValue ?? "-"} ms
                                </span>
                              </span>
                            </button>

                            {!uniform && !motionActive ? (
                              <div className="flex shrink-0 items-center gap-1.5">
                                <input
                                  id={`gif-delay-${file.id}`}
                                  type="number"
                                  inputMode="numeric"
                                  min={GIF_MIN_DELAY}
                                  max={GIF_MAX_DELAY}
                                  step={10}
                                  value={raw}
                                  onChange={(event) =>
                                    updateFrameDelay(
                                      file.id,
                                      event.target.value,
                                    )
                                  }
                                  disabled={processing}
                                  aria-label={t(
                                    `Durasi frame ${index + 1} (ms)`,
                                    `Frame ${index + 1} delay (ms)`,
                                  )}
                                  aria-invalid={invalid || undefined}
                                  aria-describedby={
                                    invalid ? "gif-delay-error" : undefined
                                  }
                                  className={`${controlClass} num min-h-11 w-[72px] px-2 text-right text-[13px]`}
                                />
                                <span
                                  className="text-[11px] text-paper-600"
                                  aria-hidden="true"
                                >
                                  ms
                                </span>
                              </div>
                            ) : null}
                          </div>

                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 pl-[52px]">
                            <span className="min-h-4 text-[11px] leading-relaxed text-danger-500">
                              {invalid && !motionActive
                                ? t(
                                    `Gunakan ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
                                    `Use ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
                                  )
                                : ""}
                            </span>
                            <div className="flex shrink-0 items-center">
                              <button
                                type="button"
                                onClick={() => handleMove(file.id, "up")}
                                disabled={processing || index === 0}
                                aria-label={t(
                                  `Naikkan ${file.name}`,
                                  `Move ${file.name} up`,
                                )}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-paper-200 hover:text-paper-900 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <ArrowUp
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMove(file.id, "down")}
                                disabled={
                                  processing || index === files.length - 1
                                }
                                aria-label={t(
                                  `Turunkan ${file.name}`,
                                  `Move ${file.name} down`,
                                )}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-paper-200 hover:text-paper-900 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <ArrowDown
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemove(file.id)}
                                disabled={processing}
                                aria-label={t(
                                  `Hapus ${file.name}`,
                                  `Remove ${file.name}`,
                                )}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-control text-paper-600 transition-colors duration-150 hover:bg-danger-50 hover:text-danger-500 disabled:cursor-not-allowed disabled:opacity-30"
                              >
                                <Trash2
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Clapperboard
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t(
                    "Pilih beberapa gambar untuk dijadikan GIF beranimasi. Satu gambar pun bisa dijadikan GIF diam.",
                    "Select several images to turn into an animated GIF. Even a single image can become a still GIF.",
                  )}
                </p>
              )}
            </div>

            {files.length > 0 && currentFile ? (
              <div
                data-workbench-preview
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-medium text-paper-900">
                    {t("Pratinjau animasi", "Animation preview")}
                  </h3>
                  <span className="num text-[11px] text-paper-600">
                    {motionActive
                      ? t(
                          `${motionLabel} · Frame ${motionFrameIndex + 1} dari ${motionFrameCount}`,
                          `${motionLabel} · Frame ${motionFrameIndex + 1} of ${motionFrameCount}`,
                        )
                      : t(
                          `Frame ${activeIndex + 1} dari ${files.length} / ${currentDelay} ms`,
                          `Frame ${activeIndex + 1} of ${files.length} / ${currentDelay} ms`,
                        )}
                  </span>
                </div>
                <div className="mx-auto mt-4" style={{ maxWidth: cssWidth }}>
                  <canvas
                    ref={canvasRef}
                    aria-label={t(
                      "Pratinjau frame GIF",
                      "GIF frame preview",
                    )}
                    className="block h-auto w-full rounded-[4px] border border-paper-300 bg-paper-100"
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStep(-1)}
                    disabled={processing || files.length <= 1 || motionActive}
                    aria-label={t("Frame sebelumnya", "Previous frame")}
                    icon={
                      <ChevronLeft
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    }
                  >
                    {t("Sebelumnya", "Previous")}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPlaying((value) => !value)}
                    disabled={
                      processing || (files.length <= 1 && !motionActive)
                    }
                    aria-pressed={playing}
                    icon={
                      playing ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      )
                    }
                  >
                    {playing ? t("Jeda", "Pause") : t("Putar", "Play")}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStep(1)}
                    disabled={processing || files.length <= 1 || motionActive}
                    aria-label={t("Frame berikutnya", "Next frame")}
                    icon={
                      <ChevronRight
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                    }
                  >
                    {t("Berikutnya", "Next")}
                  </Button>
                </div>
                <p className="mt-3 text-center text-xs leading-relaxed text-paper-600">
                  {motionActive
                    ? t(
                        "Pratinjau memutar efek gerak. Hasil GIF memakai jumlah frame dan durasi efek yang dipilih.",
                        "The preview plays the motion effect. The GIF uses the chosen frame count and effect delay.",
                      )
                    : t(
                        "Pratinjau memakai durasi tiap frame. Kecepatan di penampil GIF bisa sedikit berbeda.",
                        "The preview uses each frame's delay. Playback speed in GIF viewers may vary slightly.",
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
                    "GIF disusun dari gambar sesuai urutan dan durasi tiap frame. Gambar asli tidak diubah.",
                    "The GIF is built from the images in order using each frame's delay. Original images are untouched.",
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
              <Fieldset legend={t("Ukuran GIF", "GIF size")}>
                <RadioChips
                  name="gif-size"
                  label={t("Ukuran GIF", "GIF size")}
                  value={settings.sizeId}
                  options={sizeOptions}
                  onChange={(value) =>
                    updateSettings({ sizeId: value as GifSizeId })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.sizeId === "custom" ? (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Field
                    id="gif-custom-width"
                    label={t("Lebar (px)", "Width (px)")}
                    error={customSizeError}
                  >
                    <TextInput
                      id="gif-custom-width"
                      type="number"
                      inputMode="numeric"
                      min={GIF_MIN_SIDE}
                      max={GIF_MAX_SIDE}
                      step={1}
                      value={settings.customWidth}
                      onChange={(event) =>
                        updateSettings({
                          customWidth: Number(event.target.value),
                        })
                      }
                      disabled={processing}
                      aria-invalid={!customSizeValid || undefined}
                    />
                  </Field>
                  <Field
                    id="gif-custom-height"
                    label={t("Tinggi (px)", "Height (px)")}
                  >
                    <TextInput
                      id="gif-custom-height"
                      type="number"
                      inputMode="numeric"
                      min={GIF_MIN_SIDE}
                      max={GIF_MAX_SIDE}
                      step={1}
                      value={settings.customHeight}
                      onChange={(event) =>
                        updateSettings({
                          customHeight: Number(event.target.value),
                        })
                      }
                      disabled={processing}
                      aria-invalid={!customSizeValid || undefined}
                    />
                  </Field>
                </div>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {settings.sizeId === "original"
                    ? t(
                        `Sisi terpanjang gambar pertama dibatasi maksimal ${GIF_MAX_SIDE} px.`,
                        `The first image's longest side is capped at ${GIF_MAX_SIDE} px.`,
                      )
                    : t(
                        `Kanvas persegi. Ukuran kustom menerima ${GIF_MIN_SIDE}–${GIF_MAX_SIDE} px per sisi.`,
                        `Square canvas. Custom size accepts ${GIF_MIN_SIDE}–${GIF_MAX_SIDE} px per side.`,
                      )}
                </p>
              )}

              <div className="mt-4">
                <Fieldset
                  legend={t("Posisi gambar", "Image fit")}
                  hint={t(
                    "Muat utuh menjaga seluruh gambar terlihat; isi penuh memotong tepi yang berlebih.",
                    "Contain keeps the whole image visible; cover crops overflowing edges.",
                  )}
                >
                  <RadioChips
                    name="gif-fit"
                    label={t("Posisi gambar", "Image fit")}
                    value={settings.fit}
                    options={fitOptions}
                    onChange={(value) =>
                      updateSettings({ fit: value as GifFit })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-4">
                <ColorControl
                  id="gif-bg"
                  label={t("Warna latar", "Background color")}
                  value={settings.bgColor}
                  onChange={(value) => updateSettings({ bgColor: value })}
                  disabled={processing}
                />
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Efek gerak (1 gambar)", "Motion effect (single image)")}
                hint={t(
                  "Pilih efek agar satu foto bergerak seperti GIF animasi. Beberapa gambar tetap menjadi slideshow.",
                  "Pick an effect to animate a single photo like a motion GIF. Multiple images still play as a slideshow.",
                )}
              >
                <RadioChips
                  name="gif-motion"
                  label={t("Efek gerak", "Motion effect")}
                  value={settings.motion}
                  options={motionOptions}
                  onChange={(value) =>
                    updateSettings({ motion: value as GifMotionId })
                  }
                  disabled={processing}
                />
              </Fieldset>

              {settings.motion !== "none" ? (
                <>
                  {files.length > 1 ? (
                    <p className="mt-2 text-xs leading-relaxed text-paper-600">
                      {t(
                        "Efek gerak hanya aktif saat memakai 1 gambar. Saat ini beberapa gambar diputar sebagai slideshow.",
                        "The motion effect only applies to a single image. With several images, the GIF plays as a slideshow.",
                      )}
                    </p>
                  ) : null}
                  <div className="mt-3">
                    <Field
                      id="gif-motion-frames"
                      label={t(
                        `Jumlah frame animasi, ${motionFrameCount}`,
                        `Animation frame count, ${motionFrameCount}`,
                      )}
                      hint={t(
                        `Semakin banyak frame, gerakan makin mulus (${GIF_MOTION_FRAME_MIN}–${GIF_MOTION_FRAME_MAX}).`,
                        `More frames make smoother motion (${GIF_MOTION_FRAME_MIN}–${GIF_MOTION_FRAME_MAX}).`,
                      )}
                    >
                      <input
                        id="gif-motion-frames"
                        type="range"
                        min={GIF_MOTION_FRAME_MIN}
                        max={GIF_MOTION_FRAME_MAX}
                        step={4}
                        value={motionFrameCount}
                        onChange={(event) =>
                          updateSettings({
                            motionFrames: Number(event.target.value),
                          })
                        }
                        disabled={processing}
                        className="range-ink w-full"
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field
                      id="gif-motion-delay"
                      label={t(
                        `Durasi per frame efek, ${motionDelay} ms`,
                        `Effect delay per frame, ${motionDelay} ms`,
                      )}
                      hint={t(
                        `${GIF_MOTION_DELAY_MIN}–${GIF_MOTION_DELAY_MAX} ms. Lebih kecil = gerakan lebih halus; 80 ms cocok untuk sebagian besar efek.`,
                        `${GIF_MOTION_DELAY_MIN}–${GIF_MOTION_DELAY_MAX} ms. Lower is smoother; 80 ms suits most effects.`,
                      )}
                    >
                      <input
                        id="gif-motion-delay"
                        type="range"
                        min={GIF_MOTION_DELAY_MIN}
                        max={GIF_MOTION_DELAY_MAX}
                        step={10}
                        value={motionDelay}
                        onChange={(event) =>
                          updateSettings({
                            motionDelay: Number(event.target.value),
                          })
                        }
                        disabled={processing}
                        className="range-ink w-full"
                      />
                    </Field>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-paper-600">
                    {t(
                      `Total durasi efek: ${((motionFrameCount * motionDelay) / 1000).toFixed(2)} s.`,
                      `Total effect duration: ${((motionFrameCount * motionDelay) / 1000).toFixed(2)} s.`,
                    )}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Tanpa efek, satu gambar menghasilkan GIF diam. Pilih efek gerak agar satu foto terlihat hidup.",
                    "With no effect, one image becomes a still GIF. Pick a motion effect to bring a single photo to life.",
                  )}
                </p>
              )}
            </AsideBlock>

            <AsideBlock>
              <Fieldset
                legend={t("Jumlah warna", "Color count")}
                hint={t(
                  "Lebih sedikit warna membuat file lebih kecil; 256 warna paling halus.",
                  "Fewer colors make a smaller file; 256 colors look smoothest.",
                )}
              >
                <RadioChips
                  name="gif-colors"
                  label={t("Jumlah warna", "Color count")}
                  value={String(settings.colors)}
                  options={colorOptions}
                  onChange={(value) =>
                    updateSettings({
                      colors: Number(value) as GifColorCount,
                    })
                  }
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Pengulangan", "Loop")}>
                  <RadioChips
                    name="gif-loop"
                    label={t("Pengulangan", "Loop")}
                    value={settings.loop}
                    options={loopOptions}
                    onChange={(value) =>
                      updateSettings({ loop: value as GifLoopId })
                    }
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              <h3 className="text-sm font-medium text-paper-900">
                {t("Durasi frame", "Frame delay")}
              </h3>
              {motionActive ? (
                <p className="mt-1 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Efek gerak aktif untuk 1 gambar. Atur kecepatan lewat Durasi per frame efek di bagian Efek gerak.",
                    "The motion effect is active for a single image. Set its speed with Effect delay per frame in the Motion effect section.",
                  )}
                </p>
              ) : (
                <>
                  <div className="mt-2">
                    <CheckField
                      id="gif-uniform"
                      label={t(
                        "Durasi sama untuk semua frame",
                        "Same delay for every frame",
                      )}
                      checked={uniform}
                      onChange={(checked) => {
                        invalidate();
                        setUniform(checked);
                      }}
                      disabled={processing}
                    />
                  </div>

                  {uniform ? (
                    <>
                      <div className="mt-3">
                        <Field
                          id="gif-uniform-delay"
                          label={t(
                            "Durasi per frame (ms)",
                            "Delay per frame (ms)",
                          )}
                          error={!uniformDelayValid ? delayError : undefined}
                          hint={t(
                            `${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms. 1000 ms = 1 detik.`,
                            `${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms. 1000 ms = 1 second.`,
                          )}
                        >
                          <TextInput
                            id="gif-uniform-delay"
                            type="number"
                            inputMode="numeric"
                            min={GIF_MIN_DELAY}
                            max={GIF_MAX_DELAY}
                            step={10}
                            value={uniformDelay}
                            onChange={(event) => {
                              invalidate();
                              setUniformDelay(event.target.value);
                            }}
                            disabled={processing}
                            aria-invalid={!uniformDelayValid || undefined}
                          />
                        </Field>
                      </div>
                    </>
                  ) : (
                    <p className="mt-1 text-xs leading-relaxed text-paper-600">
                      {t(
                        `Atur durasi tiap frame (${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms) lewat kolom di daftar frame.`,
                        `Set each frame's delay (${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms) using the fields in the frame list.`,
                      )}
                    </p>
                  )}
                </>
              )}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membuat GIF", "Making GIF")}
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
                  {t("Buat GIF", "Make GIF")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih minimal satu gambar untuk mulai membuat GIF.",
                    "Select at least one image to start making a GIF.",
                  )}
                </WorkbenchNote>
              ) : !customSizeValid ? (
                <WorkbenchNote>
                  {t(
                    "Perbaiki ukuran GIF kustom terlebih dahulu.",
                    "Fix the custom GIF size first.",
                  )}
                </WorkbenchNote>
              ) : !delaysValid && !motionActive ? (
                <WorkbenchNote>
                  {t(
                    `Perbaiki durasi frame agar berada di ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
                    `Fix frame delays so they are within ${GIF_MIN_DELAY}–${GIF_MAX_DELAY} ms.`,
                  )}
                </WorkbenchNote>
              ) : overBatch ? (
                <WorkbenchNote>
                  {t(
                    "Total gambar melewati 200 MB. Kurangi jumlah gambar terlebih dahulu.",
                    "Total image size exceeds 200 MB. Remove some images first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Gambar asli tidak diubah. Hasil diunduh sebagai satu file GIF.",
                    "Original images are untouched. The result downloads as a single GIF file.",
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
          job.result ? (
            <GifResultCard
              result={job.result.file}
              width={job.result.width}
              height={job.result.height}
              frames={job.result.frames}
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
              ? `${formatCount(motionActive ? motionFrameCount : files.length)} ${motionActive ? t("frame animasi", "animated frames") : t("frame", "frames")} / ${formatCount(output.width)} x ${formatCount(output.height)} px`
              : t("Pilih gambar dulu", "Select images first")
          }
          buttonLabel={t("Buat GIF", "Make GIF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
