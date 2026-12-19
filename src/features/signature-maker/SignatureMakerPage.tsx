import {
  Check,
  Download,
  Info,
  PenLine,
  RotateCcw,
  Upload,
} from "lucide-react";
import "@fontsource/dancing-script/latin-600.css";
import "@fontsource/great-vibes/latin-400.css";
import "@fontsource/pacifico/latin-400.css";
import "@fontsource/sacramento/latin-400.css";
import "@fontsource/satisfy/latin-400.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AsideBlock,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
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
import { useStoredState } from "../../hooks/useStoredState";
import { downloadBlob } from "../../lib/fs/download";
import {
  exportSignatureBlob,
  INK_HEX,
  removeWhiteBackground,
  renderStrokes,
  renderTextSignature,
  strokesAreEmpty,
  type BrushSize,
  type InkColor,
  type Stroke,
} from "../../lib/signature/canvas";

type InputMode = "draw" | "type" | "upload";

// Self-hosted so the signature page never requests a third-party font CDN.
const TEXT_FONTS = [
  { value: "Dancing Script", label: "Dancing Script" },
  { value: "Great Vibes", label: "Great Vibes" },
  { value: "Pacifico", label: "Pacifico" },
  { value: "Sacramento", label: "Sacramento" },
  { value: "Satisfy", label: "Satisfy" },
];

const COLOR_OPTIONS: { value: InkColor; label: string }[] = [
  { value: "black", label: "Hitam" },
  { value: "blue", label: "Biru" },
  { value: "dark-blue", label: "Biru tua" },
  { value: "red", label: "Merah" },
];

const BRUSH_OPTIONS: { value: BrushSize; label: string }[] = [
  { value: "thin", label: "Tipis" },
  { value: "medium", label: "Sedang" },
  { value: "thick", label: "Tebal" },
];

const SIZE_OPTIONS = [
  { value: "400", label: "400 px" },
  { value: "800", label: "800 px" },
  { value: "1200", label: "1200 px" },
];

const CANVAS_W = 560;
const CANVAS_H = 220;

export function SignatureMakerPage() {
  const { locale, t } = useLocale();
  const tool = getTool("signature-maker", locale);

  // Settings (persisted)
  const [inkColor, setInkColor] = useStoredState<InkColor>(
    "utilo:sig:color",
    "black",
  );
  const [brushSize, setBrushSize] = useStoredState<BrushSize>(
    "utilo:sig:brush",
    "medium",
  );
  const [outputSize, setOutputSize] = useStoredState<string>(
    "utilo:sig:size",
    "800",
  );
  const [mode, setMode] = useStoredState<InputMode>("utilo:sig:mode", "draw");
  const [signText, setSignText] = useStoredState<string>(
    "utilo:sig:text",
    "",
  );
  const [fontFamily, setFontFamily] = useStoredState<string>(
    "utilo:sig:font",
    TEXT_FONTS[0]!.value,
  );

  // Drawing state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const currentStroke = useRef<Stroke>([]);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Upload state
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);

  // Export state
  const [exportBlob, setExportBlob] = useState<Blob | null>(null);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  // ——— Redraw on strokes/color/brush change ———
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderStrokes(ctx, strokes, inkColor, brushSize);
    setExportBlob(null);
  }, [strokes, inkColor, brushSize]);

  // ——— Pointer helpers ———
  function getPos(
    e: React.PointerEvent<HTMLCanvasElement>,
  ): { x: number; y: number; pressure: number } {
    const rect = canvasRef.current!.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      pressure: e.pressure > 0 ? e.pressure : 0.5,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "draw") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawing.current = true;
    const pos = getPos(e);
    currentStroke.current = [pos];
    lastPoint.current = { x: pos.x, y: pos.y };
    setExportBlob(null);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current || mode !== "draw") return;
    const pos = getPos(e);
    // Minimum distance filter to avoid jitter
    const lp = lastPoint.current;
    if (lp) {
      const dx = pos.x - lp.x;
      const dy = pos.y - lp.y;
      if (dx * dx + dy * dy < 1) return;
    }
    currentStroke.current = [...currentStroke.current, pos];
    lastPoint.current = { x: pos.x, y: pos.y };

    // Live preview of current stroke
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderStrokes(
      ctx,
      [...strokes, currentStroke.current],
      inkColor,
      brushSize,
    );
  }

  function handlePointerUp() {
    if (!isDrawing.current || mode !== "draw") return;
    isDrawing.current = false;
    lastPoint.current = null;
    if (currentStroke.current.length > 0) {
      setStrokes((prev) => [...prev, currentStroke.current]);
      currentStroke.current = [];
    }
  }

  function handleClearCanvas() {
    setStrokes([]);
    currentStroke.current = [];
    setExportBlob(null);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }
  }

  function handleUndoLast() {
    setStrokes((prev) => prev.slice(0, -1));
    setExportBlob(null);
  }

  // ——— Text mode ———
  useEffect(() => {
    if (mode !== "type") return;
    setExportBlob(null);
  }, [signText, fontFamily, inkColor, mode]);

  // ——— Upload mode ———
  function handleUploadFile(files: FileList | null) {
    setUploadError(null);
    setUploadedDataUrl(null);
    setExportBlob(null);
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError(t("File bukan gambar.", "File is not an image."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(t("Gambar terlalu besar. Maksimal 10 MB.", "Image too large. Maximum 10 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedDataUrl(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  // ——— Generate / Export ———
  const hasContent =
    mode === "draw"
      ? !strokesAreEmpty(strokes)
      : mode === "type"
        ? signText.trim().length > 0
        : uploadedDataUrl !== null;

  async function handleGenerate() {
    setExporting(true);
    setExportBlob(null);
    try {
      const tw = Number(outputSize);

      if (mode === "draw") {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const blob = await exportSignatureBlob(
          canvas,
          strokes,
          inkColor,
          brushSize,
          tw,
        );
        setExportBlob(blob);
      } else if (mode === "type") {
        const blob = await renderTextSignature(
          signText.trim(),
          inkColor,
          fontFamily,
          80,
        );
        setExportBlob(blob);
      } else if (uploadedDataUrl) {
        // Load image, remove white background, export
        const img = new Image();
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.src = uploadedDataUrl;
        });
        const tmpCanvas = document.createElement("canvas");
        tmpCanvas.width = img.naturalWidth;
        tmpCanvas.height = img.naturalHeight;
        const ctx = tmpCanvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(
          0,
          0,
          tmpCanvas.width,
          tmpCanvas.height,
        );
        ctx.putImageData(removeWhiteBackground(imgData), 0, 0);

        // Scale to output size
        const scale = tw / tmpCanvas.width;
        const outCanvas = document.createElement("canvas");
        outCanvas.width = tw;
        outCanvas.height = Math.round(tmpCanvas.height * scale);
        const outCtx = outCanvas.getContext("2d");
        if (!outCtx) return;
        outCtx.drawImage(
          tmpCanvas,
          0, 0, tmpCanvas.width, tmpCanvas.height,
          0, 0, outCanvas.width, outCanvas.height,
        );

        const blob = await new Promise<Blob>((resolve, reject) =>
          outCanvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("Export failed"))),
            "image/png",
          ),
        );
        setExportBlob(blob);
      }
    } finally {
      setExporting(false);
    }
  }

  function handleDownload() {
    if (!exportBlob) return;
    downloadBlob(exportBlob, "tanda-tangan-utilo.png");
  }

  async function handleCopyImage() {
    if (!exportBlob) return;
    try {
      const item = new ClipboardItem({ "image/png": exportBlob });
      await navigator.clipboard.write([item]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write not supported — fallback to download
      handleDownload();
    }
  }

  // ——— Drag-to-drop on upload area ———
  function handleDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    handleUploadFile(e.dataTransfer.files);
  }

  const exportPreviewUrl = useMemo(
    () => (exportBlob ? URL.createObjectURL(exportBlob) : null),
    [exportBlob],
  );

  // Cleanup object URL
  useEffect(() => {
    return () => {
      if (exportPreviewUrl) URL.revokeObjectURL(exportPreviewUrl);
    };
  }, [exportPreviewUrl]);

  const inkDot = INK_HEX[inkColor];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            {/* ——— Mode selector ——— */}
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Fieldset legend={t("Cara membuat tanda tangan", "How to create")}>
                <RadioChips
                  name="sig-mode"
                  label={t("Cara membuat", "Creation mode")}
                  value={mode}
                  options={[
                    {
                      value: "draw",
                      label: t("Gambar", "Draw"),
                    },
                    {
                      value: "type",
                      label: t("Teks", "Type"),
                    },
                    {
                      value: "upload",
                      label: t("Upload", "Upload"),
                    },
                  ]}
                  onChange={(v) => {
                    setMode(v as InputMode);
                    setExportBlob(null);
                  }}
                />
              </Fieldset>
              <p className="mt-2 text-xs text-paper-500">
                {mode === "draw"
                  ? t(
                      "Gambar tanda tangan langsung di kanvas menggunakan mouse, stylus, atau jari.",
                      "Draw your signature directly on the canvas with a mouse, stylus, or finger.",
                    )
                  : mode === "type"
                    ? t(
                        "Ketik namamu dan pilih font kursif yang kamu sukai.",
                        "Type your name and choose a cursive font you like.",
                      )
                    : t(
                        "Upload foto tanda tangan. Latar putih akan otomatis dihilangkan.",
                        "Upload a photo of your signature. White background is removed automatically.",
                      )}
              </p>
            </div>

            {/* ——— DRAW MODE ——— */}
            {mode === "draw" ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-paper-900">
                    {t("Kanvas tanda tangan", "Signature canvas")}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleUndoLast}
                      disabled={strokes.length === 0}
                      aria-label={t("Undo coretan terakhir", "Undo last stroke")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-paper-500 px-3 text-xs text-paper-600 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("Undo", "Undo")}
                    </button>
                    <button
                      type="button"
                      onClick={handleClearCanvas}
                      disabled={strokes.length === 0}
                      aria-label={t("Hapus semua coretan", "Clear canvas")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border border-paper-500 px-3 text-xs text-paper-600 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t("Hapus semua", "Clear all")}
                    </button>
                  </div>
                </div>

                {/* Canvas */}
                <div
                  className="mt-3 overflow-hidden rounded-card border border-paper-300 bg-white"
                  style={{ aspectRatio: `${CANVAS_W}/${CANVAS_H}` }}
                >
                  <canvas
                    ref={canvasRef}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    className="block h-full w-full touch-none"
                    style={{ cursor: "crosshair" }}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    aria-label={t(
                      "Kanvas untuk menggambar tanda tangan",
                      "Canvas for drawing your signature",
                    )}
                    role="img"
                  />
                </div>

                {strokes.length === 0 ? (
                  <p className="mt-3 text-center text-xs text-paper-600">
                    {t(
                      "Mulai menggambar di sini",
                      "Start drawing here",
                    )}
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* ——— TYPE MODE ——— */}
            {mode === "type" ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <Field
                  id="sig-text"
                  label={t("Nama atau teks tanda tangan", "Name or signature text")}
                  hint={t("Maksimal 60 karakter.", "Maximum 60 characters.")}
                >
                  <TextInput
                    id="sig-text"
                    type="text"
                    value={signText}
                    maxLength={60}
                    onChange={(e) => { setSignText(e.target.value); setExportBlob(null); }}
                    placeholder={t("Nama kamu...", "Your name...")}
                  />
                </Field>

                {/* Font preview */}
                {signText.trim() ? (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium text-paper-700">
                      {t("Pilih font", "Choose a font")}
                    </p>
                    {TEXT_FONTS.map((font) => (
                      <button
                        key={font.value}
                        type="button"
                        onClick={() => { setFontFamily(font.value); setExportBlob(null); }}
                        className={[
                          "w-full cursor-pointer rounded-card border px-4 py-3 text-left transition-colors",
                          fontFamily === font.value
                            ? "border-accent-500 bg-accent-50"
                            : "border-paper-200 bg-surface hover:bg-paper-50",
                        ].join(" ")}
                        aria-pressed={fontFamily === font.value}
                      >
                        <span
                          className="block text-3xl leading-tight"
                          style={{
                            fontFamily: `"${font.value}", cursive`,
                            color: inkDot,
                          }}
                        >
                          {signText.trim()}
                        </span>
                        <span className="mt-1 block text-[11px] text-paper-500">
                          {font.label}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-paper-500">
                    {t(
                      "Ketik namamu di atas untuk melihat pratinjau font.",
                      "Type your name above to preview fonts.",
                    )}
                  </p>
                )}
              </div>
            ) : null}

            {/* ——— UPLOAD MODE ——— */}
            {mode === "upload" ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <input
                  ref={uploadRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="sr-only"
                  onChange={(e) => handleUploadFile(e.target.files)}
                  aria-label={t("Pilih gambar tanda tangan", "Choose signature image")}
                />

                {!uploadedDataUrl ? (
                  <label
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-paper-300 bg-paper-50 p-10 text-center transition-colors hover:border-accent-400 hover:bg-accent-50/30"
                    onClick={() => uploadRef.current?.click()}
                    role="button"
                    aria-label={t("Pilih atau seret gambar", "Choose or drop an image")}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && uploadRef.current?.click()}
                  >
                    <Upload className="mb-3 h-8 w-8 text-paper-500" aria-hidden="true" />
                    <p className="text-sm font-medium text-paper-700">
                      {t("Seret gambar ke sini atau klik untuk memilih", "Drop an image here or click to choose")}
                    </p>
                    <p className="mt-1 text-xs text-paper-500">
                      {t("JPG, PNG, atau WebP. Maks 10 MB.", "JPG, PNG, or WebP. Max 10 MB.")}
                    </p>
                  </label>
                ) : (
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-paper-900">
                        {t("Gambar tanda tangan", "Signature image")}
                      </p>
                      <button
                        type="button"
                        onClick={() => { setUploadedDataUrl(null); setExportBlob(null); }}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-control border border-paper-500 px-2.5 text-xs text-paper-600 transition-colors hover:bg-paper-100"
                      >
                        {t("Ganti", "Replace")}
                      </button>
                    </div>
                    <div className="mt-3 overflow-hidden rounded-card border border-paper-200 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAHUlEQVQ4jWNgYGD4z8BQDwAEgAF/QualIAAA3CQAAAAASUVORK5CYII=')] bg-repeat">
                      <img
                        src={uploadedDataUrl}
                        alt={t("Pratinjau tanda tangan", "Signature preview")}
                        className="block max-h-48 w-full object-contain"
                      />
                    </div>
                    <p className="mt-2 text-xs text-paper-500">
                      {t(
                        "Latar putih akan dihilangkan saat mengunduh.",
                        "White background will be removed on download.",
                      )}
                    </p>
                  </div>
                )}

                {uploadError ? (
                  <div className="mt-3">
                    <Alert tone="warning" title={t("Gagal memuat gambar", "Failed to load image")}>
                      {uploadError}
                    </Alert>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* ——— Export result / preview ——— */}
            {exportBlob && exportPreviewUrl ? (
              <section
                aria-labelledby="hasil-tanda-tangan"
                className="rounded-panel border border-accent-200 bg-accent-50/40 p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2
                      id="hasil-tanda-tangan"
                      tabIndex={-1}
                      className="text-sm font-medium text-paper-900 focus:outline-none"
                    >
                      {t("Tanda tangan siap diunduh", "Signature ready to download")}
                    </h2>
                    <p className="mt-0.5 text-xs text-paper-500">
                      PNG transparan · {outputSize} px lebar
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyImage()}
                      aria-label={copied ? t("Disalin", "Copied") : t("Salin gambar", "Copy image")}
                      className={[
                        "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-control border px-3 text-xs transition-colors",
                        copied
                          ? "border-accent-400 bg-accent-100 text-accent-700"
                          : "border-paper-500 text-paper-600 hover:bg-paper-100",
                      ].join(" ")}
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : null}
                      {copied ? t("Disalin", "Copied") : t("Salin", "Copy")}
                    </button>
                    <Button onClick={handleDownload}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {t("Unduh PNG", "Download PNG")}
                    </Button>
                  </div>
                </div>

                {/* Preview on checker background */}
                <div
                  className="mt-4 flex min-h-24 items-center justify-center overflow-hidden rounded-card border border-paper-200 p-4"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='8' height='8' fill='%23e5e3dd'/%3E%3Crect x='8' y='8' width='8' height='8' fill='%23e5e3dd'/%3E%3Crect x='8' y='0' width='8' height='8' fill='%23f5f3ef'/%3E%3Crect x='0' y='8' width='8' height='8' fill='%23f5f3ef'/%3E%3C/svg%3E\")",
                  }}
                  aria-label={t("Pratinjau tanda tangan", "Signature preview")}
                >
                  <img
                    src={exportPreviewUrl}
                    alt={t("Pratinjau tanda tangan dengan latar transparan", "Signature preview on transparent background")}
                    className="max-h-32 w-auto object-contain"
                  />
                </div>
              </section>
            ) : null}

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Hasil berupa PNG transparan yang bisa langsung ditempel ke dokumen, PDF, atau email.",
                    "The output is a transparent PNG that can be pasted directly into documents, PDFs, or emails.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            {/* Ink color */}
            <AsideBlock divided={false}>
              <Fieldset legend={t("Warna tinta", "Ink color")}>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={[
                        "relative flex h-11 cursor-pointer items-center gap-2 rounded-control border px-3 text-sm transition-colors",
                        "focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500",
                        inkColor === opt.value
                          ? "border-accent-500 bg-accent-50 font-medium text-accent-700"
                          : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
                      ].join(" ")}
                    >
                      <input
                        type="radio"
                        name="ink-color"
                        value={opt.value}
                        checked={inkColor === opt.value}
                        onChange={() => { setInkColor(opt.value); setExportBlob(null); }}
                        className="sr-only"
                      />
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: INK_HEX[opt.value] }}
                        aria-hidden="true"
                      />
                      <span className="num text-[13px]">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </Fieldset>
            </AsideBlock>

            {/* Brush size — only relevant for draw and upload */}
            {mode !== "type" ? (
              <AsideBlock>
                <Fieldset legend={t("Ketebalan", "Brush size")}>
                  <RadioChips
                    name="brush-size"
                    label={t("Ketebalan kuas", "Brush size")}
                    value={brushSize}
                    options={BRUSH_OPTIONS}
                    onChange={(v) => { setBrushSize(v as BrushSize); setExportBlob(null); }}
                  />
                </Fieldset>
              </AsideBlock>
            ) : null}

            {/* Output size */}
            <AsideBlock>
              <Fieldset legend={t("Ukuran PNG", "PNG width")}>
                <RadioChips
                  name="output-size"
                  label={t("Ukuran PNG keluaran", "Output PNG width")}
                  value={outputSize}
                  options={SIZE_OPTIONS}
                  onChange={(v) => { setOutputSize(v); setExportBlob(null); }}
                />
              </Fieldset>
              <p className="mt-2 text-xs text-paper-500">
                {t(
                  "Lebar PNG hasil unduhan. Tinggi menyesuaikan rasio.",
                  "Width of the downloaded PNG. Height scales proportionally.",
                )}
              </p>
            </AsideBlock>

            {/* Generate button */}
            <AsideBlock>
              <Button
                fullWidth
                size="lg"
                onClick={() => void handleGenerate()}
                disabled={!hasContent || exporting}
                loading={exporting}
              >
                <PenLine className="h-4 w-4" aria-hidden="true" />
                {exporting
                  ? t("Membuat...", "Generating...")
                  : exportBlob
                    ? t("Buat ulang", "Regenerate")
                    : t("Buat tanda tangan", "Create signature")}
              </Button>

              {!hasContent ? (
                <WorkbenchNote>
                  {mode === "draw"
                    ? t(
                        "Gambar tanda tangan di kanvas terlebih dahulu.",
                        "Draw your signature on the canvas first.",
                      )
                    : mode === "type"
                      ? t(
                          "Ketik namamu terlebih dahulu.",
                          "Type your name first.",
                        )
                      : t(
                          "Upload foto tanda tanganmu terlebih dahulu.",
                          "Upload a photo of your signature first.",
                        )}
                </WorkbenchNote>
              ) : !exportBlob ? (
                <WorkbenchNote>
                  {t(
                    "Tekan tombol untuk membuat file PNG siap unduh.",
                    "Press the button to generate a downloadable PNG file.",
                  )}
                </WorkbenchNote>
              ) : null}
            </AsideBlock>

            {/* Tips */}
            <AsideBlock>
              <p className="text-xs font-medium text-paper-700">
                {t("Tips penggunaan", "Usage tips")}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-paper-600">
                <li className="flex gap-2">
                  <span aria-hidden="true">→</span>
                  {t(
                    "Gunakan stylus atau jari untuk hasil tangan lebih alami.",
                    "Use a stylus or finger for a more natural handwritten look.",
                  )}
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true">→</span>
                  {t(
                    "PNG transparan bisa ditempel langsung ke alat Tanda Tangan PDF di Utilo.",
                    "The transparent PNG can be used directly in Utilo's Sign PDF tool.",
                  )}
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true">→</span>
                  {t(
                    "Untuk Word atau Excel, insert gambar PNG lalu atur posisinya.",
                    'For Word or Excel, insert the PNG image and position it as needed.',
                  )}
                </li>
              </ul>
            </AsideBlock>
          </>
        }
      />

      <StickyActionBar
        countLabel={t(
          `PNG transparan · ${outputSize} px`,
          `Transparent PNG · ${outputSize} px`,
        )}
        buttonLabel={
          exporting
            ? t("Membuat...", "Generating...")
            : exportBlob
              ? t("Buat ulang", "Regenerate")
              : t("Buat tanda tangan", "Create signature")
        }
        onClick={() => void handleGenerate()}
        disabled={!hasContent || exporting}
        loading={exporting}
      />
    </ToolPage>
  );
}
