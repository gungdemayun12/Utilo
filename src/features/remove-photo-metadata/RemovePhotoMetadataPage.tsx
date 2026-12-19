import { ImageOff, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildImageSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName } from "../../lib/format/names";
import {
  inspectImageMetadata,
  removeImageMetadata,
  type ImageMetadataFormat,
  type ImageMetadataReport,
  type MetadataFindingKind,
  type RemoveMetadataResult,
} from "../../lib/image/removeMetadata";
import type { ResultFile } from "../../lib/types";
import { IMAGE_ACCEPT } from "../../lib/validation/files";

type RemoveMetadataJob = {
  result: ResultFile;
  metadata: RemoveMetadataResult;
};

type Translate = (id: string, en: string) => string;

function formatLabel(format: ImageMetadataFormat, t: Translate): string {
  if (format === "jpeg") return "JPEG";
  if (format === "png") return "PNG";
  if (format === "webp") return "WebP";
  return t("Tidak dikenal", "Unknown");
}

function findingKindLabel(kind: MetadataFindingKind, t: Translate): string {
  if (kind === "exif") return "EXIF";
  if (kind === "gps") return t("GPS / lokasi", "GPS / location");
  if (kind === "xmp") return "XMP";
  if (kind === "comment") return t("Komentar", "Comment");
  if (kind === "icc") return t("Profil ICC", "ICC profile");
  if (kind === "text") return t("Teks", "Text");
  return t("Stempel waktu", "Timestamp");
}

function findingTone(
  kind: MetadataFindingKind,
): "neutral" | "warning" | "danger" {
  if (kind === "gps") return "danger";
  if (kind === "exif" || kind === "xmp") return "warning";
  return "neutral";
}

function FindingList({
  report,
  variant,
  t,
}: {
  report: ImageMetadataReport;
  variant: "before" | "after";
  t: Translate;
}) {
  if (!report.hasMetadata) {
    return (
      <p className="text-sm leading-relaxed text-paper-700">
        {variant === "after"
          ? t(
              "Tidak ada metadata tersisa. EXIF, GPS, XMP, komentar, dan profil warna sudah hilang.",
              "No metadata remains. EXIF, GPS, XMP, comments, and color profiles are gone.",
            )
          : t(
              "Tidak ada metadata yang terdeteksi di gambar ini.",
              "No metadata was detected in this image.",
            )}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {report.findings.map((finding, index) => (
        <li
          key={`${finding.kind}-${index}`}
          className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs"
        >
          <Badge tone={findingTone(finding.kind)}>
            {findingKindLabel(finding.kind, t)}
          </Badge>
          <span className="break-all font-mono text-paper-700">
            {finding.detail}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function RemovePhotoMetadataPage() {
  const { locale, t } = useLocale();
  const tool = getTool("remove-photo-metadata", locale);
  const build = useCallback((file: File) => buildImageSource(file), []);
  const picker = useFilePicker({
    multiple: false,
    maxFiles: 1,
    build,
  });
  const job = useJob<RemoveMetadataJob>();

  const currentFile = picker.files[0] ?? null;
  const [inspection, setInspection] = useState<{
    fileId: string;
    report: ImageMetadataReport;
  } | null>(null);

  useEffect(() => {
    if (!currentFile) {
      setInspection(null);
      return;
    }
    let cancelled = false;
    const fileId = currentFile.id;
    const file = currentFile.file;

    void file
      .arrayBuffer()
      .then((buffer) => {
        if (cancelled) return;
        const report = inspectImageMetadata(new Uint8Array(buffer));
        setInspection({ fileId, report });
      })
      .catch(() => {
        if (!cancelled) setInspection(null);
      });

    return () => {
      cancelled = true;
    };
  }, [currentFile]);

  const inspectionReport =
    inspection && currentFile && inspection.fileId === currentFile.id
      ? inspection.report
      : null;

  const files = picker.files;
  const processing = job.isProcessing;
  const result = job.result;

  const beforeReport = result?.metadata.before ?? inspectionReport;

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleProcess() {
    if (!currentFile || processing) return;
    const item = currentFile;

    void job.run(async (signal, progress) => {
      progress({
        value: 12,
        label: t("Membaca metadata...", "Reading metadata..."),
      });
      const removed = await removeImageMetadata(item.file, { signal });
      progress({
        value: 86,
        label: t("Memeriksa hasil...", "Checking output..."),
      });

      const removedCount = removed.before.findings.length;
      const dims = `${formatCount(removed.width)} x ${formatCount(removed.height)} px`;
      const format = formatLabel(removed.after.format, t);
      const note =
        removedCount > 0
          ? t(
              `${formatCount(removedCount)} metadata dihapus. ${dims}, format ${format}.`,
              `${formatCount(removedCount)} metadata entries removed. ${dims}, ${format} format.`,
            )
          : t(
              `Tidak ada metadata terdeteksi; gambar tetap disimpan ulang. ${dims}, format ${format}.`,
              `No metadata was detected; the image was still re-saved. ${dims}, ${format} format.`,
            );

      const output: ResultFile = {
        name: `${baseName(item.name)}-${t("tanpa-metadata", "no-metadata")}.${removed.extension}`,
        blob: removed.blob,
        beforeBytes: item.size,
        afterBytes: removed.blob.size,
        note,
      };

      progress({
        value: 100,
        label: t("Menyiapkan hasil...", "Preparing output..."),
      });
      return { result: output, metadata: removed };
    });
  }

  const metadataSummary = beforeReport
    ? beforeReport.hasMetadata
      ? t(
          `${formatCount(beforeReport.findings.length)} temuan`,
          `${formatCount(beforeReport.findings.length)} findings`,
        )
      : t("Tidak ada", "None")
    : "-";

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
      label: t("Format", "Format"),
      value: beforeReport ? formatLabel(beforeReport.format, t) : "-",
    },
    {
      label: t("Metadata", "Metadata"),
      value: metadataSummary,
    },
  ];

  const findingsCount = beforeReport?.findings.length ?? 0;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={IMAGE_ACCEPT}
                icon="image"
                onFiles={(incoming) => {
                  job.reset();
                  void picker.addFiles(incoming);
                }}
                disabled={processing}
                compact={files.length > 0}
                title={
                  files.length > 0
                    ? t("Ganti gambar", "Replace image")
                    : t("Tarik foto ke sini", "Drop a photo here")
                }
                hint={t(
                  "Satu foto JPG, PNG, atau WebP, maksimal 25 MB.",
                  "One JPG, PNG, or WebP photo, up to 25 MB.",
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
                  <ImageOff
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  {t(
                    "EXIF, lokasi GPS, XMP, komentar, dan profil warna dibuang dengan menyimpan ulang gambar di browser.",
                    "EXIF, GPS location, XMP, comments, and color profiles are stripped by re-saving the image in your browser.",
                  )}
                </p>
              )}
            </div>

            {beforeReport && !result ? (
              <section
                aria-labelledby="metadata-preview-heading"
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2
                    id="metadata-preview-heading"
                    className="text-sm font-medium text-paper-900"
                  >
                    {t("Metadata di gambar ini", "Metadata in this image")}
                  </h2>
                  <Badge tone={beforeReport.hasMetadata ? "warning" : "success"}>
                    {beforeReport.hasMetadata
                      ? t(
                          `${formatCount(findingsCount)} temuan`,
                          `${formatCount(findingsCount)} findings`,
                        )
                      : t("Bersih", "Clean")}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-paper-600">
                  {t("Format terdeteksi", "Detected format")}:{" "}
                  {formatLabel(beforeReport.format, t)}
                </p>
                <div className="mt-3" data-metadata-part="before">
                  <FindingList report={beforeReport} variant="before" t={t} />
                </div>
              </section>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Foto diperiksa dan ditulis ulang langsung di browser. Tidak ada gambar yang dikirim ke server, dan file asli tidak diubah.",
                    "The photo is inspected and re-encoded right in the browser. No image is sent to a server, and the original file stays untouched.",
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
                  label={t("Menghapus metadata", "Removing metadata")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleProcess}
                  disabled={!currentFile || processing}
                >
                  {t("Hapus metadata", "Remove metadata")}
                </Button>
              )}

              {files.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Pilih satu foto untuk mulai memeriksa metadata.",
                    "Select a photo to start inspecting metadata.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Gambar digambar ulang ke kanvas lalu disimpan tanpa metadata. Kualitas visual sedikit berubah karena encoding ulang.",
                    "The image is redrawn onto a canvas and saved without metadata. Visual quality changes slightly because of re-encoding.",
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
                      "Foto asli tetap ada dan tidak berubah.",
                      "The original photo is untouched.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <WorkbenchNote>
                {t(
                  "JPG disimpan dengan kualitas 92% dan WebP 95%. PNG disimpan ulang tanpa profil warna. Format mengikuti gambar asli.",
                  "JPG is saved at 92% quality and WebP at 95%. PNG is re-saved without a color profile. The format follows the original image.",
                )}
              </WorkbenchNote>
            </AsideBlock>
          </>
        }
        result={
          result ? (
            <>
              <ResultCard
                result={result.result}
                onAgain={job.reset}
                onClear={job.reset}
              />
              <section
                aria-labelledby="metadata-compare-heading"
                className="mt-4 rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <h2
                  id="metadata-compare-heading"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Sebelum dan sesudah", "Before and after")}
                </h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div
                    data-metadata-part="before"
                    className="rounded-card border border-paper-200 bg-paper-50 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-medium text-paper-900">
                        {t("Sebelum", "Before")}
                      </h3>
                      <Badge
                        tone={
                          result.metadata.before.hasMetadata
                            ? "warning"
                            : "success"
                        }
                      >
                        {result.metadata.before.hasMetadata
                          ? t(
                              `${formatCount(result.metadata.before.findings.length)} temuan`,
                              `${formatCount(result.metadata.before.findings.length)} findings`,
                            )
                          : t("Bersih", "Clean")}
                      </Badge>
                    </div>
                    <div className="mt-2">
                      <FindingList
                        report={result.metadata.before}
                        variant="before"
                        t={t}
                      />
                    </div>
                  </div>
                  <div
                    data-metadata-part="after"
                    className="rounded-card border border-paper-200 bg-paper-50 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-medium text-paper-900">
                        {t("Sesudah", "After")}
                      </h3>
                      <Badge
                        tone={
                          result.metadata.after.hasMetadata
                            ? "warning"
                            : "success"
                        }
                      >
                        {result.metadata.after.hasMetadata
                          ? t(
                              `${formatCount(result.metadata.after.findings.length)} temuan`,
                              `${formatCount(result.metadata.after.findings.length)} findings`,
                            )
                          : t("Bersih", "Clean")}
                      </Badge>
                    </div>
                    <div className="mt-2">
                      <FindingList
                        report={result.metadata.after}
                        variant="after"
                        t={t}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </>
          ) : null
        }
      />

      {files.length > 0 && !processing && !result ? (
        <StickyActionBar
          countLabel={
            beforeReport?.hasMetadata
              ? `${t("1 gambar", "1 image")} / ${t(
                  `${formatCount(findingsCount)} metadata`,
                  `${formatCount(findingsCount)} metadata entries`,
                )}`
              : t("1 gambar / metadata diperiksa", "1 image / metadata checked")
          }
          buttonLabel={t("Hapus metadata", "Remove metadata")}
          onClick={handleProcess}
          disabled={!currentFile}
        />
      ) : null}
    </ToolPage>
  );
}
