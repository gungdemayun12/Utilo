import {
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
  ScanQrCode,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName } from "../../lib/format/names";
import { downloadBlob } from "../../lib/fs/download";
import { scanQrImage, type QrScanResult } from "../../lib/image/scanQr";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

type QrJob = {
  qr: QrScanResult;
  fileName: string;
};

function QrResultCard({
  result,
  fileName,
  onAgain,
  onClear,
}: {
  result: QrScanResult;
  fileName: string;
  onAgain: () => void;
  onClear: () => void;
}) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const trimmed = result.text.trim();
  const isLink = /^https?:\/\/\S+$/i.test(trimmed);
  let linkHost = "";
  if (isLink) {
    try {
      linkHost = new URL(trimmed).host;
    } catch {
      linkHost = "";
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  function handleDownload() {
    const blob = new Blob([result.text], { type: "text/plain;charset=utf-8" });
    downloadBlob(blob, `${baseName(fileName)}-qr.txt`);
  }

  return (
    <section
      aria-labelledby="hasil-selesai"
      className="rounded-panel border border-paper-200 bg-surface p-5 shadow-card md:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={headingRef}
              id="hasil-selesai"
              tabIndex={-1}
              className="text-lg font-medium text-paper-900 focus:outline-none"
            >
              {t("QR code terbaca", "QR code decoded")}
            </h2>
            <Badge tone="success">v{result.version}</Badge>
          </div>
          <p className="mt-1 text-sm text-paper-600">
            {t(
              "Isi QR code berhasil dibaca sepenuhnya di browser.",
              "The QR code content was decoded entirely in your browser.",
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void handleCopy()}
            icon={
              copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )
            }
          >
            {copied ? t("Tersalin", "Copied") : t("Salin teks", "Copy text")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownload}
            icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            .txt
          </Button>
        </div>
      </div>

      <div className="mt-4 rounded-card border border-paper-200 bg-paper-50 p-3">
        <p
          id="qr-result-text"
          className="max-h-64 overflow-auto whitespace-pre-wrap break-all font-mono text-sm leading-relaxed text-paper-900"
        >
          {result.text}
        </p>
      </div>

      {isLink ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={trimmed}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-paper-300 bg-paper-50 px-4 text-sm font-medium text-accent-700 underline decoration-accent-500 underline-offset-2 transition-colors duration-150 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {t("Buka tautan", "Open link")}
            {linkHost ? ` (${linkHost})` : ""}
          </a>
          <span className="text-xs text-paper-600">
            {t(
              "Tautan dibuka di tab baru. Pastikan kamu memercayai alamatnya.",
              "The link opens in a new tab. Make sure you trust the address.",
            )}
          </span>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <Badge>
          {t(`Versi ${result.version}`, `Version ${result.version}`)}
        </Badge>
        <Badge>
          {t(
            `Dipindai ${formatCount(result.width)} x ${formatCount(result.height)} px`,
            `Scanned ${formatCount(result.width)} x ${formatCount(result.height)} px`,
          )}
        </Badge>
        <Badge>
          {t(
            `Asli ${formatCount(result.originalWidth)} x ${formatCount(result.originalHeight)} px`,
            `Original ${formatCount(result.originalWidth)} x ${formatCount(result.originalHeight)} px`,
          )}
        </Badge>
        <Badge>
          {t(
            `${formatCount(result.binaryData.length)} byte data`,
            `${formatCount(result.binaryData.length)} data bytes`,
          )}
        </Badge>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={onAgain}
          icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Pindai lagi", "Scan again")}
        </Button>
        <Button
          variant="ghost"
          onClick={onClear}
          icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
        >
          {t("Hapus gambar", "Clear image")}
        </Button>
      </div>
    </section>
  );
}

export function ScanQrPage() {
  const { locale, t } = useLocale();
  const tool = getTool("scan-qr", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: false,
    maxFiles: 1,
    build,
  });
  const job = useJob<QrJob>();

  const currentFile = picker.files[0] ?? null;
  const files = picker.files;
  const processing = job.isProcessing;
  const result = job.result;

  function handleFiles(incoming: File[]) {
    job.reset();
    void picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleScan() {
    if (!currentFile || processing) return;
    const item = currentFile;

    void job.run(async (signal, progress) => {
      progress({
        value: 15,
        label: t("Menyiapkan gambar...", "Preparing image..."),
      });
      const qr = await scanQrImage(item.file, { signal });
      progress({
        value: 90,
        label: t("Menyusun hasil...", "Preparing output..."),
      });
      progress({
        value: 100,
        label: t("Selesai", "Done"),
      });
      return { qr, fileName: item.name };
    });
  }

  function handleScanAgain() {
    job.reset();
  }

  function handleClear() {
    job.reset();
    picker.reset();
  }

  const statusValue = result
    ? t("Terbaca", "Decoded")
    : job.status === "error"
      ? t("Tidak ditemukan", "Not found")
      : t("Belum dipindai", "Not scanned");

  const summaryItems = [
    {
      label: t("Gambar", "Images"),
      value: currentFile ? t("1 file", "1 file") : t("Belum ada", "None"),
    },
    {
      label: t("Ukuran", "Size"),
      value: currentFile ? formatBytes(currentFile.size) : "-",
    },
    {
      label: t("Dimensi", "Dimensions"),
      value:
        currentFile?.width && currentFile.height
          ? `${formatCount(currentFile.width)} x ${formatCount(currentFile.height)}`
          : "-",
    },
    {
      label: t("Status", "Status"),
      value: statusValue,
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                icon="image"
                onFiles={handleFiles}
                disabled={processing}
                compact={files.length > 0}
                title={
                  files.length > 0
                    ? t("Ganti gambar", "Replace image")
                    : t("Tarik gambar QR ke sini", "Drop a QR image here")
                }
                hint={t(
                  "Satu gambar JPG, PNG, atau WebP berisi QR code, maksimal 25 MB.",
                  "One JPG, PNG, or WebP image containing a QR code, up to 25 MB.",
                )}
                buttonLabel={
                  files.length > 0
                    ? t("Ganti gambar", "Replace image")
                    : t("Pilih gambar", "Select image")
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={picker.errors}
                  onDismiss={picker.clearErrors}
                />
              </div>

              {files.length > 0 ? (
                <div className="mt-5">
                  <FileList
                    files={files}
                    label={t("Gambar terpilih", "Selected image")}
                    onRemove={handleRemove}
                    disabled={processing}
                  />
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <ScanQrCode
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t(
                    "Gunakan screenshot atau foto QR code yang jelas dan tidak terpotong. Gambar kecil atau miring dicoba dengan beberapa ukuran pembacaan.",
                    "Use a clear, uncropped screenshot or photo of the QR code. Small or skewed images are tried at several scan sizes.",
                  )}
                </p>
              )}
            </div>

            {result ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <p className="text-sm leading-relaxed text-paper-700">
                  {t(
                    "Hasil QR muncul di bawah. Teks bisa disalin, diunduh sebagai .txt, dan tautan http atau https bisa dibuka langsung.",
                    "The QR result appears below. The text can be copied, downloaded as .txt, and http or https links can be opened directly.",
                  )}
                </p>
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
                    "QR code dibaca langsung di browser. Gambar dan isi QR code tidak dikirim ke server atau disimpan.",
                    "QR codes are decoded right in your browser. Images and decoded content are never sent to a server or stored.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan gambar", "Image summary")}
              items={summaryItems}
            />

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Membaca QR code", "Decoding QR code")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleScan}
                  disabled={!currentFile || processing}
                >
                  {t("Baca QR code", "Decode QR code")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih satu gambar berisi QR code untuk mulai.",
                    "Select an image with a QR code to start.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Gambar diperkecil atau diperbesar otomatis agar QR code tetap terbaca. Jika tidak ada QR, gambar dicoba dengan beberapa ukuran.",
                    "The image is scaled down or up automatically so the QR code stays readable. If no QR is found, several sizes are tried.",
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
                    title={t("Proses dihentikan", "Processing stopped")}
                  >
                    {t(
                      "Gambar asli tetap ada dan tidak berubah.",
                      "The original image is untouched.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <WorkbenchNote>
                {t(
                  "Cocok untuk QR berisi tautan, teks, nomor, atau data kontak. QR yang rusak berat atau tertutup mungkin tidak terbaca.",
                  "Works with QR codes containing links, text, numbers, or contact data. Heavily damaged or covered codes may not be readable.",
                )}
              </WorkbenchNote>
            </AsideBlock>
          </>
        }
        result={
          result ? (
            <QrResultCard
              result={result.qr}
              fileName={result.fileName}
              onAgain={handleScanAgain}
              onClear={handleClear}
            />
          ) : null
        }
      />

      {files.length > 0 && !processing && !result ? (
        <StickyActionBar
          countLabel={t("1 gambar / QR code", "1 image / QR code")}
          buttonLabel={t("Baca QR code", "Decode QR code")}
          onClick={handleScan}
          disabled={!currentFile}
        />
      ) : null}
    </ToolPage>
  );
}
