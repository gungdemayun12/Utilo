import { ClipboardCheck, Copy, Download, FileSearch, ShieldCheck } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
import { FileList } from "../../components/files/FileList";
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
import { Button } from "../../components/ui/Button";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, providerName, sanitizeFileName } from "../../lib/format/names";
import { downloadBlob } from "../../lib/fs/download";
import { extractPdfText, type PdfTextResult } from "../../lib/pdf/edit";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

export function PdfToTextPage() {
  const { locale, t } = useLocale();
  const tool = getTool("pdf-to-text", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<PdfTextResult>();

  const [copied, setCopied] = useState(false);

  const file = picker.files[0];
  const processing = job.isProcessing;
  const disabled = processing || !file;
  const result = job.result;

  async function handleFiles(incoming: File[]) {
    job.reset();
    setCopied(false);
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    setCopied(false);
    picker.removeFile(id);
  }

  function handleProcess() {
    if (!file || disabled) return;

    void job.run(async (signal, report) => {
      report({ value: 1, label: t("Membuka PDF...", "Opening PDF...") });
      return extractPdfText(file.file, report, signal);
    });
  }

  async function handleCopy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    if (!file || !result) return;
    const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" });
    downloadBlob(blob, sanitizeFileName(`${baseName(file.name)}.txt`));
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Teks", "Text"),
          value: result
            ? t(
                `${formatCount(result.characters)} karakter`,
                `${formatCount(result.characters)} chars`,
              )
            : "-",
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Teks", "Text"), value: "-" },
      ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={PDF_ACCEPT}
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={Boolean(file)}
                title={
                  file
                    ? t("Ganti PDF", "Replace PDF")
                    : t("Tarik PDF ke sini", "Drop a PDF here")
                }
                hint={
                  file
                    ? t(
                        "Pilih file lain untuk mengganti PDF yang sedang dipakai.",
                        "Choose another file to replace the current PDF.",
                      )
                    : t(
                        "Atau pilih dari perangkat. Satu PDF per proses.",
                        "Or pick from your device. One PDF per job.",
                      )
                }
                buttonLabel={
                  file ? t("Ganti file", "Replace file") : t("Pilih PDF", "Select PDF")
                }
              />

              {limits.mobile ? (
                <p className="num mt-3 text-[11px] text-paper-600">
                  {t(
                    `Batas file: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB dan ${limits.pdfMaxPages} halaman.`,
                    `File limit: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB and ${limits.pdfMaxPages} pages.`,
                  )}
                </p>
              ) : null}

              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>

              {file ? (
                <div className="mt-5">
                  <FileList
                    files={picker.files}
                    label={t("File terpilih", "Selected file")}
                    onRemove={handleRemove}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <FileSearch className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Teks dibaca per halaman, lalu bisa disalin atau diunduh sebagai TXT.",
                    "Text is extracted page by page and can be copied or downloaded as TXT.",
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
                    "PDF hasil scan yang hanya berisi gambar tidak punya lapisan teks. Dokumen seperti itu memerlukan OCR.",
                    "Scanned PDFs made purely of images contain no text layer. Those documents require OCR.",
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
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membaca teks", "Reading text")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Ambil teks", "Extract text")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Semua halaman dibaca berurutan dan digabung dalam satu hasil.",
                    "All pages are read sequentially and joined into one output.",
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
          result ? (
            <section
              aria-labelledby="hasil-teks"
              className="rounded-panel border border-paper-200 bg-surface p-5 shadow-card md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="hasil-teks"
                    tabIndex={-1}
                    className="text-lg font-medium text-paper-900 focus:outline-none"
                  >
                    {t("Teks siap dipakai", "Extracted text ready")}
                  </h2>
                  <p className="mt-1 text-sm text-paper-600">
                    {t(
                      `${formatCount(result.pages)} halaman / ${formatCount(result.characters)} karakter`,
                      `${formatCount(result.pages)} pages / ${formatCount(result.characters)} characters`,
                    )}
                    {result.emptyPages.length > 0
                      ? t(
                          ` / ${formatCount(result.emptyPages.length)} halaman tanpa teks`,
                          ` / ${formatCount(result.emptyPages.length)} empty pages`,
                        )
                      : ""}
                  </p>
                </div>
                <span className="num rounded-[4px] border border-paper-200 bg-paper-50 px-2 py-1 text-[11px] text-paper-600">
                  TXT
                </span>
              </div>

              {result.text.length === 0 ? (
                <div className="mt-4">
                  <Alert
                    tone="warning"
                    title={t("Tidak ada teks yang terbaca", "No readable text found")}
                  >
                    {t(
                      "PDF ini kemungkinan hasil scan. Utilo membaca lapisan teks, bukan mengenali tulisan pada gambar.",
                      "This PDF appears to be scanned images. Utilo reads embedded text layers rather than running OCR on images.",
                    )}
                  </Alert>
                </div>
              ) : (
                <>
                  {result.emptyPages.length > 0 ? (
                    <p className="num mt-3 text-[11px] leading-relaxed text-paper-600">
                      {t("Halaman tanpa teks", "Pages without text")}:{" "}
                      {result.emptyPages.join(", ")}
                    </p>
                  ) : null}
                  <label
                    htmlFor="hasil-teks-area"
                    className="mt-4 block text-sm font-medium text-paper-900"
                  >
                    {t("Hasil teks", "Text output")}
                  </label>
                  <textarea
                    id="hasil-teks-area"
                    readOnly
                    value={result.text}
                    rows={14}
                    className="mt-2 w-full resize-y rounded-control border border-paper-500 bg-paper-50 px-3 py-2 text-sm leading-relaxed text-paper-900 focus-visible:border-accent-500"
                  />
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      onClick={() => void handleCopy()}
                      icon={
                        copied ? (
                          <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )
                      }
                    >
                      {copied ? t("Tersalin", "Copied") : t("Salin teks", "Copy text")}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={handleDownload}
                      icon={<Download className="h-4 w-4" aria-hidden="true" />}
                    >
                      {t("Unduh TXT", "Download TXT")}
                    </Button>
                    <Button variant="ghost" onClick={job.reset}>
                      {t("Kosongkan", "Clear")}
                    </Button>
                  </div>
                  {file ? (
                    <p
                      className="mt-3 truncate text-xs text-paper-600"
                      title={providerName(sanitizeFileName(`${baseName(file.name)}.txt`))}
                    >
                      {providerName(sanitizeFileName(`${baseName(file.name)}.txt`))}
                    </p>
                  ) : null}
                </>
              )}

              {result.text.length === 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={job.reset}>
                    {t("Coba PDF lain", "Try another PDF")}
                  </Button>
                </div>
              ) : null}
            </section>
          ) : null
        }
      />

      {file && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t(
            `${formatCount(file.pages ?? 0)} halaman`,
            `${formatCount(file.pages ?? 0)} pages`,
          )}
          buttonLabel={t("Ambil teks", "Extract text")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
