import { Files, ShieldCheck } from "lucide-react";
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
import { Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { mergePdfFiles } from "../../lib/pdf/write";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits, LIMITS } from "../../lib/validation/limits";
import {
  PDF_ACCEPT,
  totalBytes,
  totalPages,
} from "../../lib/validation/files";

export function MergePdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("merge-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({
    multiple: true,
    maxFiles: LIMITS.imageMaxCount,
    build,
  });
  const job = useJob<ResultFile>();
  const [outputBase, setOutputBase] = useState("");

  const processing = job.isProcessing;
  const files = picker.files;
  const bytes = totalBytes(files);
  const pages = totalPages(files);
  const overBatch = bytes > LIMITS.batchMaxBytes;
  const disabled =
    processing || files.length < 2 || overBatch || picker.isReading;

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
    if (files.length < 2 || disabled) return;

    const cleaned = outputBase.trim().replace(/\.pdf$/i, "");
    const suffix = t("gabungan", "merged");
    const fallback = files[0] ? `${baseName(files[0].name)}-${suffix}` : `utilo-${suffix}`;
    const name = sanitizeFileName(`${cleaned || fallback}.pdf`);

    void job.run(async (signal, report) => {
      const result = await mergePdfFiles(
        files.map((item) => item.file),
        report,
        signal,
      );

      return {
        name,
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman dari ${files.length} PDF. Bookmark dan tautan internal tidak dijamin ikut terbawa.`,
          `${formatCount(result.pages)} pages from ${files.length} PDFs. Bookmarks and internal links may not be preserved.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = [
    { label: "File", value: `${files.length} PDF` },
    { label: t("Halaman", "Pages"), value: `${formatCount(pages)}` },
    { label: "Total", value: formatBytes(bytes) },
    {
      label: t("Hasil", "Output"),
      value: files.length > 0 ? t("Satu PDF", "Single PDF") : "-",
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={PDF_ACCEPT}
                multiple
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing}
                compact={files.length > 0}
                title={
                  files.length > 0
                    ? t("Tambah PDF lain", "Add more PDFs")
                    : t("Tarik PDF ke sini", "Drop PDFs here")
                }
                hint={t(
                  "Pilih dua PDF atau lebih. Kamu bisa mengatur urutannya setelah masuk.",
                  "Select two or more PDFs. You can adjust their order after adding.",
                )}
                buttonLabel={
                  files.length > 0 ? t("Tambah file", "Add files") : t("Pilih PDF", "Select PDFs")
                }
              />

              {limits.mobile ? (
                <p className="num mt-3 text-[11px] text-paper-600">
                  {t(
                    `Batas file: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB per PDF dan ${limits.pdfMaxPages} halaman per PDF.`,
                    `File limit: ${Math.round(limits.pdfMaxBytes / (1024 * 1024))} MB per PDF and ${limits.pdfMaxPages} pages per PDF.`,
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
                    title={t("Total file terlalu besar", "Total file size too large")}
                  >
                    {t(
                      `Total ${formatBytes(bytes)} melewati batas 200 MB sekali proses. Hapus beberapa file, lalu gabungkan dalam dua kelompok.`,
                      `Total ${formatBytes(bytes)} exceeds the 200 MB per-batch limit. Remove a few files and merge in two batches.`,
                    )}
                  </Alert>
                </div>
              ) : null}

              {files.length > 0 ? (
                <div className="mt-5">
                  <FileList
                    files={files}
                    label={t("Urutan file", "File order")}
                    onRemove={handleRemove}
                    onMove={handleMove}
                    disabled={processing}
                  />
                  <p className="mt-2 text-xs leading-relaxed text-paper-600">
                    {t(
                      "Urutan dari atas ke bawah menjadi urutan halaman di hasil. Gunakan tombol panah untuk memindahkan file.",
                      "Order from top to bottom becomes the page order in the output. Use the arrow buttons to reorder files.",
                    )}
                  </p>
                </div>
              ) : (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <Files className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Minimal dua PDF. File asli tidak diubah.",
                    "At least two PDFs. Original files are unchanged.",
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
                    "Penggabungan menyalin halaman asli tanpa merasterisasi. Ukuran dan orientasi halaman tetap seperti sumbernya. File asli tidak diubah.",
                    "Merging copies original pages without rasterizing. Page size and orientation stay identical to the source. Original files are unchanged.",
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
              <Field
                id="merge-output-name"
                label={t("Nama file hasil", "Output file name")}
                hint={t(
                  "Tanpa .pdf. Jika kosong, Utilo memakai nama file pertama ditambah -gabungan.",
                  "Without .pdf. If blank, Utilo uses the first file name with -merged.",
                )}
              >
                <TextInput
                  id="merge-output-name"
                  value={outputBase}
                  onChange={(event) => {
                    setOutputBase(event.target.value);
                    invalidate();
                  }}
                  placeholder={t("utilo-gabungan", "utilo-merged")}
                  disabled={processing}
                />
              </Field>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menggabung PDF", "Merging PDFs")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Gabung PDF", "Merge PDF")}
                </Button>
              )}

              {files.length < 2 ? (
                <WorkbenchNote>
                  {files.length === 1
                    ? t(
                        "Tambahkan satu PDF lagi untuk mulai menggabung.",
                        "Add one more PDF to start merging.",
                      )
                    : t("Pilih minimal dua PDF untuk mulai.", "Select at least two PDFs to start.")}
                </WorkbenchNote>
              ) : overBatch ? (
                <WorkbenchNote>
                  {t(
                    "Total file melewati 200 MB. Kurangi jumlah file terlebih dahulu.",
                    "Total size exceeds 200 MB. Remove some files first.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Bookmark dan tautan internal tidak dijamin ikut terbawa.",
                    "Bookmarks and internal links may not be preserved.",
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
                      "File asli tetap ada dan bisa digabung ulang.",
                      "Original files are untouched and can be merged again.",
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
          countLabel={t(
            `${files.length} PDF / ${formatBytes(bytes)} / ${formatCount(pages)} halaman`,
            `${files.length} PDFs / ${formatBytes(bytes)} / ${formatCount(pages)} pages`,
          )}
          buttonLabel={t("Gabung PDF", "Merge PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
