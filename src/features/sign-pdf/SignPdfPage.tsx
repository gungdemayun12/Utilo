import { PenLine, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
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
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildImageSource, buildPdfSource } from "../../lib/files/source";
import { formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  addPdfSignature,
  signatureWidthFraction,
  type SignaturePosition,
  type SignatureSize,
} from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import {
  formatRangePreview,
  parsePageRanges,
  RangeError as PageRangeError,
} from "../../lib/validation/ranges";
import { IMAGE_ACCEPT, PDF_ACCEPT } from "../../lib/validation/files";

const PREVIEW_MARGIN = "7%";

export function SignPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("sign-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const buildPdf = useCallback((file: File) => buildPdfSource(file, limits), [limits]);
  const buildImage = useCallback((file: File) => buildImageSource(file), []);
  const pdfPicker = useFilePicker({ multiple: false, maxFiles: 1, build: buildPdf });
  const signPicker = useFilePicker({ multiple: false, maxFiles: 1, build: buildImage });
  const job = useJob<ResultFile>();
  const resetJob = job.reset;

  const positionOptions: { value: SignaturePosition; label: string }[] = [
    { value: "bottom-right", label: t("Bawah kanan", "Bottom right") },
    { value: "bottom-left", label: t("Bawah kiri", "Bottom left") },
    { value: "bottom-center", label: t("Bawah tengah", "Bottom center") },
    { value: "top-right", label: t("Atas kanan", "Top right") },
    { value: "top-left", label: t("Atas kiri", "Top left") },
  ];

  const sizeOptions: { value: SignatureSize; label: string }[] = [
    { value: "small", label: t("Kecil", "Small") },
    { value: "medium", label: t("Sedang", "Medium") },
    { value: "large", label: t("Besar", "Large") },
  ];

  const [position, setPosition] = useStoredState<SignaturePosition>(
    "utilo:sign-pdf:position",
    "bottom-right",
  );
  const [size, setSize] = useStoredState<SignatureSize>("utilo:sign-pdf:size", "medium");
  const [pagesInput, setPagesInput] = useState("");

  const file = pdfPicker.files[0];
  const signature = signPicker.files[0];
  const preview = usePdfThumbs(file, 1);
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;
  const signatureSrc = signature?.previewUrl ?? null;

  useEffect(() => {
    resetJob();
  }, [file, signature, resetJob]);

  const pageParse = useMemo(() => {
    if (!file || !pagesInput.trim()) {
      return { pages: [] as number[], error: null as string | null };
    }
    try {
      return { pages: parsePageRanges(pagesInput, total).pages, error: null };
    } catch (error) {
      return {
        pages: [] as number[],
        error:
          error instanceof PageRangeError
            ? error.message
            : t(
                "Rentang tidak valid. Gunakan contoh 1-3, 5.",
                "Invalid range. Use formats like 1-3, 5.",
              ),
      };
    }
  }, [file, pagesInput, total, t]);

  const targetCount = pageParse.pages.length > 0 ? pageParse.pages.length : total;
  const disabled =
    processing || !file || !signature || Boolean(pageParse.error) || targetCount === 0;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  async function handlePdfFiles(incoming: File[]) {
    job.reset();
    await pdfPicker.addFiles(incoming);
  }

  async function handleSignatureFiles(incoming: File[]) {
    job.reset();
    await signPicker.addFiles(incoming);
  }

  function handleProcess() {
    if (!file || !signature || disabled) return;

    void job.run(async (signal, report) => {
      const result = await addPdfSignature(
        file.file,
        signature.file,
        { position, size, pages: pageParse.pages },
        report,
        signal,
      );

      return {
        name: sanitizeFileName(`${baseName(file.name)}-${t("tertanda", "signed")}.pdf`),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `Tanda tangan ditempel di ${formatCount(result.pages)} halaman.`,
          `Signature placed on ${formatCount(result.pages)} pages.`,
        ),
      } satisfies ResultFile;
    });
  }

  const overlayStyle = useMemo<CSSProperties>(() => {
    const width = `${signatureWidthFraction(size) * 100}%`;
    const style: CSSProperties = { width, opacity: 0.92 };
    if (position === "bottom-right") {
      style.right = PREVIEW_MARGIN;
      style.bottom = PREVIEW_MARGIN;
    } else if (position === "bottom-left") {
      style.left = PREVIEW_MARGIN;
      style.bottom = PREVIEW_MARGIN;
    } else if (position === "bottom-center") {
      style.left = "50%";
      style.transform = "translateX(-50%)";
      style.bottom = PREVIEW_MARGIN;
    } else if (position === "top-right") {
      style.right = PREVIEW_MARGIN;
      style.top = PREVIEW_MARGIN;
    } else {
      style.left = PREVIEW_MARGIN;
      style.top = PREVIEW_MARGIN;
    }
    return style;
  }, [position, size]);

  const summaryItems = [
    {
      label: t("PDF", "PDF"),
      value: file ? file.name : t("Belum ada", "None"),
      title: file?.name,
    },
    {
      label: t("Tanda tangan", "Signature"),
      value: signature ? signature.name : t("Belum ada", "None"),
      title: signature?.name,
    },
    { label: t("Halaman", "Pages"), value: file ? formatCount(total) : "-" },
    {
      label: t("Ditempel di", "Placed on"),
      value:
        pageParse.pages.length > 0 ? formatRangePreview(pageParse.pages) : t("Semua", "All"),
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="kicker">{t("Langkah 1", "Step 1")}</p>
                  <h3 className="mt-1 text-sm font-medium text-paper-900">
                    {t("Dokumen PDF", "PDF document")}
                  </h3>
                  <div className="mt-3">
                    <Dropzone
                      accept={PDF_ACCEPT}
                      onFiles={(incoming) => void handlePdfFiles(incoming)}
                      disabled={processing}
                      compact
                      title={
                        file
                          ? t("Ganti PDF", "Replace PDF")
                          : t("Tarik PDF ke sini", "Drop a PDF here")
                      }
                      hint={
                        file
                          ? t("Pilih file lain untuk mengganti PDF.", "Pick another file to replace the PDF.")
                          : t("Atau pilih dari perangkat.", "Or pick from your device.")
                      }
                      buttonLabel={file ? t("Ganti file", "Replace file") : t("Pilih PDF", "Select PDF")}
                    />
                  </div>
                </div>

                <div>
                  <p className="kicker">{t("Langkah 2", "Step 2")}</p>
                  <h3 className="mt-1 text-sm font-medium text-paper-900">
                    {t("Gambar tanda tangan", "Signature image")}
                  </h3>
                  <div className="mt-3">
                    <Dropzone
                      accept={IMAGE_ACCEPT}
                      onFiles={(incoming) => void handleSignatureFiles(incoming)}
                      disabled={processing}
                      compact
                      icon="image"
                      title={
                        signature
                          ? t("Ganti tanda tangan", "Replace signature")
                          : t("Tarik gambar tanda tangan", "Drop the signature image")
                      }
                      hint={t(
                        "PNG dengan latar transparan memberi hasil terbaik.",
                        "A PNG with a transparent background works best.",
                      )}
                      buttonLabel={
                        signature
                          ? t("Ganti gambar", "Replace image")
                          : t("Pilih gambar", "Select image")
                      }
                    />
                  </div>
                </div>
              </div>

              {limits.mobile ? (
                <p className="num mt-3 text-[11px] text-paper-600">
                  {t(
                    `Batas file: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB dan ${limits.pdfMaxPages} halaman.`,
                    `File limit: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB and ${limits.pdfMaxPages} pages.`,
                  )}
                </p>
              ) : null}

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={[...pdfPicker.errors, ...signPicker.errors]}
                  onDismiss={() => {
                    pdfPicker.clearErrors();
                    signPicker.clearErrors();
                  }}
                />
              </div>

              {file ? (
                <div className="mt-5">
                  <FileList
                    files={pdfPicker.files}
                    label={t("PDF terpilih", "Selected PDF")}
                    onRemove={(id) => {
                      job.reset();
                      pdfPicker.removeFile(id);
                    }}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <PenLine className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Tanda tangan ditempel sebagai gambar di atas halaman. Isi asli PDF tidak diubah.",
                    "The signature is placed as an image over the page. The original PDF content is unchanged.",
                  )}
                </p>
              )}
            </div>

            {file ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                {preview.error ? (
                  <ErrorAlerts errors={[preview.error]} onDismiss={preview.clearError} />
                ) : preview.thumbs[0] ? (
                  <>
                    <h3 className="text-sm font-medium text-paper-900">
                      {t("Pratinjau penempatan", "Placement preview")}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-paper-600">
                      {t(
                        "Perkiraan posisi tanda tangan di halaman pertama.",
                        "Approximate signature position on the first page.",
                      )}
                    </p>
                    <div className="mx-auto mt-4 w-full max-w-[320px]">
                      <div className="relative overflow-hidden rounded-[6px] border border-paper-200 bg-white">
                        <img
                          src={preview.thumbs[0].dataUrl}
                          alt={t("Pratinjau halaman pertama", "First page preview")}
                          width={preview.thumbs[0].width}
                          height={preview.thumbs[0].height}
                          className="block h-auto w-full"
                        />
                        {signatureSrc ? (
                          <img
                            src={signatureSrc}
                            alt={t("Tanda tangan", "Signature")}
                            style={overlayStyle}
                            className="pointer-events-none absolute"
                          />
                        ) : null}
                      </div>
                    </div>
                  </>
                ) : (
                  <ProgressBar
                    value={preview.progress}
                    label={t("Menyiapkan pratinjau", "Preparing preview")}
                    detail={t(`Halaman ${formatCount(total)}`, `${formatCount(total)} pages`)}
                  />
                )}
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
                    "Untuk keperluan arsip, gunakan tanda tangan hasil scan atau foto dengan latar polos.",
                    "For filing, use a scanned or photographed signature with a plain background.",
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
              <Fieldset legend={t("Posisi", "Position")}>
                <RadioChips
                  name="sign-position"
                  label={t("Posisi tanda tangan", "Signature position")}
                  value={position}
                  options={positionOptions}
                  onChange={(value) => {
                    setPosition(value as SignaturePosition);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Ukuran", "Size")}>
                <RadioChips
                  name="sign-size"
                  label={t("Ukuran tanda tangan", "Signature size")}
                  value={size}
                  options={sizeOptions}
                  onChange={(value) => {
                    setSize(value as SignatureSize);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Field
                  id="sign-pages"
                  label={t("Halaman", "Pages")}
                  hint={t(
                    "Kosongkan untuk semua halaman. Contoh 1, 3-5.",
                    "Leave empty for all pages. Example 1, 3-5.",
                  )}
                  error={pageParse.error ?? undefined}
                >
                  <TextInput
                    id="sign-pages"
                    value={pagesInput}
                    onChange={(event) => {
                      setPagesInput(event.target.value);
                      invalidate();
                    }}
                    placeholder="1, 3-5"
                    disabled={processing}
                    aria-invalid={Boolean(pageParse.error)}
                  />
                </Field>
                {pageParse.pages.length > 0 ? (
                  <p className="num mt-2 text-[11px] leading-relaxed text-paper-600">
                    {t("Ditempel di", "Placed on")}: {formatRangePreview(pageParse.pages)}
                  </p>
                ) : null}
              </div>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menempelkan tanda tangan", "Placing signature")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Tanda tangani PDF", "Sign PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : !signature ? (
                <WorkbenchNote>
                  {t(
                    "Unggah gambar tanda tangan terlebih dahulu.",
                    "Upload a signature image first.",
                  )}
                </WorkbenchNote>
              ) : pageParse.error ? (
                <WorkbenchNote>
                  {t("Perbaiki daftar halaman terlebih dahulu.", "Fix the page list first.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Ditempel di ${formatCount(targetCount)} halaman dengan ukuran ${
                      size === "small" ? "kecil" : size === "medium" ? "sedang" : "besar"
                    }.`,
                    `Placed on ${formatCount(targetCount)} pages at ${
                      size === "small" ? "small" : size === "medium" ? "medium" : "large"
                    } size.`,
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
                      "PDF asli tetap ada dan bisa diproses ulang.",
                      "Original PDF is untouched and can be processed again.",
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

      {file && signature && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t(
            `${formatCount(targetCount)} halaman / ${signature.name}`,
            `${formatCount(targetCount)} pages / ${signature.name}`,
          )}
          buttonLabel={t("Tanda tangani PDF", "Sign PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
