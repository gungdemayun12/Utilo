import { FileSearch, Info, ShieldCheck, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import { Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import {
  METADATA_FIELDS,
  readPdfMetadata,
  updatePdfMetadata,
  type MetadataEdit,
  type PdfMetadata,
} from "../../lib/pdf/metadata";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

type Draft = Record<(typeof METADATA_FIELDS)[number], string>;

const EMPTY_DRAFT: Draft = {
  title: "",
  author: "",
  subject: "",
  keywords: "",
  creator: "",
  producer: "",
};

function draftFrom(metadata: PdfMetadata): Draft {
  return {
    title: metadata.title,
    author: metadata.author,
    subject: metadata.subject,
    keywords: metadata.keywords,
    creator: metadata.creator,
    producer: metadata.producer,
  };
}

export function MetadataPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("metadata-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [metadata, setMetadata] = useState<PdfMetadata | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [reading, setReading] = useState(false);

  const file = picker.files[0];
  const processing = job.isProcessing;

  useEffect(() => {
    let cancelled = false;
    setMetadata(null);
    setDraft(EMPTY_DRAFT);

    if (!file) {
      setReading(false);
      return;
    }

    setReading(true);
    void readPdfMetadata(file.file)
      .then((info) => {
        if (cancelled) return;
        setMetadata(info);
        setDraft(draftFrom(info));
      })
      .catch(() => {
        if (cancelled) return;
        setMetadata(null);
      })
      .finally(() => {
        if (!cancelled) setReading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const changedFields = useMemo(() => {
    if (!metadata) return [] as (typeof METADATA_FIELDS)[number][];
    const original = draftFrom(metadata);
    return METADATA_FIELDS.filter((field) => draft[field].trim() !== original[field].trim());
  }, [draft, metadata]);

  const disabled = processing || !file || !metadata;

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function updateField(field: keyof Draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    invalidate();
  }

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleSave() {
    if (!file || disabled || changedFields.length === 0) return;
    const edit: MetadataEdit = {};
    for (const field of changedFields) {
      edit[field] = draft[field];
    }

    void job.run(async (signal, report) => {
      const result = await updatePdfMetadata(file.file, { edit }, report, signal);

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("metadata", "metadata")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.changed.length)} field metadata diperbarui.`,
          `${formatCount(result.changed.length)} metadata fields updated.`,
        ),
      } satisfies ResultFile;
    });
  }

  function handleStrip() {
    if (!file || disabled) return;

    void job.run(async (signal, report) => {
      const result = await updatePdfMetadata(file.file, { strip: true }, report, signal);

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("tanpa-metadata", "cleaned")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          "Seluruh metadata informasi dihapus. Isi halaman tidak berubah.",
          "All informational metadata removed. Page content is unchanged.",
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Perubahan", "Changes"),
          value: reading
            ? t("Membaca...", "Reading...")
            : changedFields.length > 0
              ? t(`${changedFields.length} field`, `${changedFields.length} fields`)
              : t("Belum ada", "None"),
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Perubahan", "Changes"), value: "-" },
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
                    "Lihat nama penulis, program pembuat, dan tanggal yang tersimpan di dalam PDF, lalu ubah atau hapus.",
                    "Inspect the author, creator app, and dates stored inside the PDF, then edit or remove them.",
                  )}
                </p>
              )}
            </div>

            {file && metadata ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h3 className="text-sm font-medium text-paper-900">
                  {t("Metadata PDF", "PDF metadata")}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Ubah field yang perlu, lalu simpan sebagai PDF baru. Field yang tidak disentuh tetap seperti semula.",
                    "Edit the fields you need, then save as a new PDF. Fields you leave alone stay as they were.",
                  )}
                </p>

                <dl className="num mt-4 grid gap-1 text-xs sm:grid-cols-[140px_1fr]">
                  <dt className="text-paper-600">{t("Dibuat", "Created")}</dt>
                  <dd className="break-words text-paper-800">
                    {metadata.creationDate || "-"}
                  </dd>
                  <dt className="text-paper-600">{t("Diubah", "Modified")}</dt>
                  <dd className="break-words text-paper-800">
                    {metadata.modificationDate || "-"}
                  </dd>
                </dl>

                <div className="mt-4 space-y-4">
                  {(
                    [
                      { field: "title", label: t("Judul", "Title") },
                      { field: "author", label: t("Penulis", "Author") },
                      { field: "subject", label: t("Subjek", "Subject") },
                      {
                        field: "keywords",
                        label: t("Kata kunci", "Keywords"),
                        hint: t("Pisahkan dengan koma.", "Separate with commas."),
                      },
                      { field: "creator", label: t("Pembuat", "Creator") },
                      { field: "producer", label: t("Produsen", "Producer") },
                    ] as {
                      field: keyof Draft;
                      label: string;
                      hint?: string;
                    }[]
                  ).map((item) => (
                    <Field
                      key={item.field}
                      id={`meta-${item.field}`}
                      label={item.label}
                      hint={item.hint}
                    >
                      <TextInput
                        id={`meta-${item.field}`}
                        value={draft[item.field]}
                        maxLength={500}
                        onChange={(event) => updateField(item.field, event.target.value)}
                        disabled={processing}
                      />
                    </Field>
                  ))}
                </div>
              </div>
            ) : null}

            {file && !metadata && !reading ? (
              <Alert tone="warning" title={t("Metadata belum terbaca", "Metadata not readable")}>
                {t(
                  "PDF ini tidak menyimpan metadata yang bisa dibaca. Kamu masih bisa menambahkannya lewat form di atas setelah file diproses ulang.",
                  "This PDF does not carry readable metadata. You can still add values through the form above after reprocessing the file.",
                )}
              </Alert>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Metadata dibaca dan ditulis langsung di halaman ini. Tidak ada file yang dikirim ke server, termasuk nama penulis dan kata kunci.",
                    "Metadata is read and written on this page. No file is sent to a server, including author names and keywords.",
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
                  label={t("Memperbarui metadata", "Updating metadata")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <div className="space-y-2">
                  <Button
                    fullWidth
                    size="lg"
                    onClick={handleSave}
                    disabled={disabled || changedFields.length === 0}
                  >
                    {t("Simpan PDF baru", "Save new PDF")}
                  </Button>
                  <Button
                    fullWidth
                    variant="secondary"
                    onClick={handleStrip}
                    disabled={disabled}
                    icon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    {t("Hapus semua metadata", "Remove all metadata")}
                  </Button>
                </div>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : reading ? (
                <WorkbenchNote>
                  {t("Membaca metadata PDF...", "Reading PDF metadata...")}
                </WorkbenchNote>
              ) : changedFields.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Ubah setidaknya satu field atau hapus seluruh metadata.",
                    "Change at least one field or remove all metadata.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `${changedFields.length} field berubah dan siap disimpan.`,
                    `${changedFields.length} fields changed and ready to save.`,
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

            {metadata ? (
              <AsideBlock>
                <div className="flex items-start gap-2">
                  <Info
                    className="mt-0.5 h-4 w-4 shrink-0 text-paper-500"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-paper-600">
                    {t(
                      "Field kosong berarti nilai tersebut memang tidak tersimpan di PDF.",
                      "An empty field means the value is simply not stored in the PDF.",
                    )}
                  </p>
                </div>
              </AsideBlock>
            ) : null}
          </>
        }
        result={
          job.result ? (
            <ResultCard result={job.result} onAgain={job.reset} onClear={job.reset} />
          ) : null
        }
      />

      {file && metadata && !processing && !job.result ? (
        <StickyActionBar
          countLabel={
            changedFields.length > 0
              ? t(
                  `${changedFields.length} field berubah`,
                  `${changedFields.length} fields changed`,
                )
              : t("Metadata asli", "Original metadata")
          }
          buttonLabel={t("Simpan PDF baru", "Save new PDF")}
          onClick={handleSave}
          disabled={disabled || changedFields.length === 0}
        />
      ) : null}
    </ToolPage>
  );
}
