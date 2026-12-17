import { Images, ShieldCheck } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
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
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  imagesToPdf,
  PAPER_SIZES,
  type FitMode,
  type PageOrientation,
  type PaperSize,
  type PdfImageQuality,
} from "../../lib/image/toPdf";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits, LIMITS } from "../../lib/validation/limits";
import { IMAGE_ACCEPT, totalBytes } from "../../lib/validation/files";

const MARGIN_OPTIONS = [
  { value: "0", label: "0 pt" },
  { value: "12", label: "12 pt" },
  { value: "24", label: "24 pt" },
  { value: "36", label: "36 pt" },
];

export function ImagesToPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("images-to-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<ResultFile>();

  const paperOptions = [
    { value: "a4", label: "A4" },
    { value: "f4", label: "F4 / Folio" },
    { value: "letter", label: "Letter" },
    { value: "image", label: t("Ikut gambar", "Match image") },
  ];

  const orientationOptions = [
    { value: "auto", label: t("Otomatis", "Auto") },
    { value: "portrait", label: t("Potret", "Portrait") },
    { value: "landscape", label: t("Lanskap", "Landscape") },
  ];

  const fitOptions = [
    { value: "contain", label: t("Muat semua", "Fit all") },
    { value: "cover", label: t("Isi halaman", "Fill page") },
  ];

  const qualityOptions: { value: PdfImageQuality; label: string }[] = [
    { value: "high", label: t("Tinggi", "High") },
    { value: "balanced", label: t("Seimbang", "Balanced") },
    { value: "small", label: t("Kecil", "Small") },
  ];

  const [paper, setPaper] = useStoredState<PaperSize>(
    "utilo:images-to-pdf:paper",
    "a4",
  );
  const [orientation, setOrientation] = useStoredState<PageOrientation>(
    "utilo:images-to-pdf:orientation",
    "auto",
  );
  const [margin, setMargin] = useStoredState<string>(
    "utilo:images-to-pdf:margin",
    "12",
  );
  const [fit, setFit] = useStoredState<FitMode>(
    "utilo:images-to-pdf:fit",
    "contain",
  );
  const [quality, setQuality] = useStoredState<PdfImageQuality>(
    "utilo:images-to-pdf:quality",
    "balanced",
  );
  const [outputBase, setOutputBase] = useState("");

  const files = picker.files;
  const total = totalBytes(files);
  const overBatch = total > LIMITS.batchMaxBytes;
  const processing = job.isProcessing;
  const paperLabel =
    paper === "image" ? t("Ikut gambar", "Match image") : PAPER_SIZES[paper].label;
  const pageFitNote =
    paper === "image"
      ? t(
          "Ukuran halaman mengikuti rasio gambar. Margin dan orientasi tidak dipakai.",
          "Page size matches each image aspect ratio. Margins and orientation do not apply.",
        )
      : fit === "cover"
        ? t(
            "Isi halaman memotong tepi gambar agar memenuhi kertas. Bagian yang terpotong tidak bisa dikembalikan.",
            "Fill page crops image edges to cover the paper. Cropped areas cannot be recovered.",
          )
        : t(
            "Muat semua menjaga seluruh gambar terlihat tanpa distorsi.",
            "Fit all keeps the entire image visible without distortion.",
          );

  const disabled = processing || files.length === 0 || overBatch;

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

  function handleMove(id: string, direction: "up" | "down") {
    job.reset();
    picker.moveFile(id, direction);
  }

  function handleProcess() {
    if (files.length === 0 || disabled) return;

    const cleaned = outputBase.trim().replace(/\.pdf$/i, "");
    const suffix = t("gambar", "images");
    const fallback = files[0]
      ? `${baseName(files[0].name)}-${suffix}`
      : `${suffix}-utilo`;
    const name = sanitizeFileName(`${cleaned || fallback}.pdf`);

    void job.run(async (signal, report) => {
      const result = await imagesToPdf(
        files.map((item) => item.file),
        {
          paper,
          orientation,
          margin: Number(margin),
          fit,
          quality,
          signal,
        },
        report,
      );

      return {
        name,
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman dari ${files.length} gambar. Setiap gambar menjadi satu halaman.`,
          `${formatCount(result.pages)} pages from ${files.length} images. Each image becomes one page.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = [
    {
      label: t("Gambar", "Images"),
      value: t(`${formatCount(files.length)} file`, `${formatCount(files.length)} files`),
    },
    { label: "Total", value: formatBytes(total) },
    { label: t("Kertas", "Paper"), value: paperLabel },
    { label: t("Halaman", "Pages"), value: formatCount(files.length) },
  ];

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
                  "JPG, PNG, atau WebP. Susun urutannya sebelum membuat PDF.",
                  "JPG, PNG, or WebP. Arrange the order before building the PDF.",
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
                      `Total ${formatBytes(total)} melewati batas 200 MB sekali proses. Hapus beberapa gambar, lalu buat PDF dalam dua kelompok.`,
                      `Total ${formatBytes(total)} exceeds the 200 MB per-batch limit. Remove a few images and create the PDF in two batches.`,
                    )}
                  </Alert>
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="mt-5">
                  <FileList
                    files={files}
                    label={t("Urutan gambar", "Image order")}
                    onRemove={handleRemove}
                    onMove={handleMove}
                    disabled={processing}
                  />
                  <p className="mt-2 text-xs leading-relaxed text-paper-600">
                    {t(
                      "Urutan dari atas ke bawah menjadi urutan halaman di PDF.",
                      "Order from top to bottom becomes the page order in the PDF.",
                    )}
                  </p>
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Images className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Transparansi PNG diberi latar putih di PDF. File asli tidak diubah.",
                    "PNG transparency is given a white background in the PDF. Original files are unchanged.",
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
                    "Gambar disusun menjadi PDF baru. Orientasi foto dari kamera ponsel dihormati saat gambar dibaca.",
                    "Images are compiled into a new PDF. Camera EXIF orientation is respected when reading photos.",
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
              <Fieldset legend={t("Ukuran kertas", "Paper size")}>
                <RadioChips
                  name="paper"
                  label={t("Ukuran kertas", "Paper size")}
                  value={paper}
                  options={paperOptions}
                  onChange={(value) => {
                    setPaper(value as PaperSize);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Field
                  id="orientation"
                  label={t("Orientasi", "Orientation")}
                  hint={
                    paper === "image"
                      ? t(
                          "Tidak dipakai saat ukuran mengikuti gambar.",
                          "Unused when matching image size.",
                        )
                      : t(
                          "Otomatis mengikuti bentuk gambar.",
                          "Automatically matches each image shape.",
                        )
                  }
                >
                  <SelectInput
                    id="orientation"
                    value={orientation}
                    onChange={(event) => {
                      setOrientation(event.target.value as PageOrientation);
                      invalidate();
                    }}
                    disabled={processing || paper === "image"}
                  >
                    {orientationOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
              </div>

              <div className="mt-4">
                <Fieldset legend="Margin">
                  <RadioChips
                    name="margin"
                    label="Margin"
                    value={margin}
                    options={MARGIN_OPTIONS}
                    onChange={(value) => {
                      setMargin(value);
                      invalidate();
                    }}
                    disabled={processing || paper === "image"}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Penyesuaian gambar", "Image fit")} hint={pageFitNote}>
                <RadioChips
                  name="fit"
                  label={t("Penyesuaian gambar", "Image fit")}
                  value={fit}
                  options={fitOptions}
                  onChange={(value) => {
                    setFit(value as FitMode);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {fit === "cover" && paper !== "image" ? (
                <div className="mt-3">
                  <Alert
                    tone="warning"
                    title={t("Tepi gambar akan terpotong", "Image edges will be cropped")}
                  >
                    {t(
                      "Pilih Muat semua jika seluruh isi gambar harus terlihat.",
                      "Select Fit all if the entire image must remain visible.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Kualitas gambar", "Image quality")}>
                <RadioChips
                  name="quality"
                  label={t("Kualitas gambar", "Image quality")}
                  value={quality}
                  options={qualityOptions}
                  onChange={(value) => {
                    setQuality(value as PdfImageQuality);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Field
                  id="images-output-name"
                  label={t("Nama file hasil", "Output file name")}
                  hint={t(
                    "Tanpa .pdf. Jika kosong, Utilo memakai nama gambar pertama ditambah -gambar.",
                    "Without .pdf. If blank, Utilo uses the first image name with -images.",
                  )}
                >
                  <TextInput
                    id="images-output-name"
                    value={outputBase}
                    onChange={(event) => {
                      setOutputBase(event.target.value);
                      invalidate();
                    }}
                    placeholder={
                      files[0]
                        ? `${baseName(files[0].name)}-${t("gambar", "images")}`
                        : t("gambar-utilo", "images-utilo")
                    }
                    disabled={processing}
                  />
                </Field>
              </div>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membuat PDF", "Creating PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Buat PDF", "Create PDF")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t("Pilih minimal satu gambar untuk mulai.", "Select at least one image to start.")}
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
                    `Hasil berisi ${formatCount(files.length)} halaman sesuai urutan daftar.`,
                    `Output will contain ${formatCount(files.length)} pages in list order.`,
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
          job.result ? (
            <ResultCard result={job.result} onAgain={job.reset} onClear={job.reset} />
          ) : null
        }
      />

      {files.length > 0 && !processing && !job.result ? (
        <StickyActionBar
          countLabel={`${formatCount(files.length)} ${t("gambar", "images")} / ${formatBytes(total)}`}
          buttonLabel={t("Buat PDF", "Create PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
