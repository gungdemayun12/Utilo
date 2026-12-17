import { Layers, ShieldCheck } from "lucide-react";
import { useCallback, useMemo } from "react";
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
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { flattenPdf, type FlattenMode } from "../../lib/pdf/flatten";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

export function FlattenPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("flatten-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [modeValue, setModeValue] = useStoredState<string>(
    "utilo:flatten-pdf:mode",
    "forms",
  );
  const mode: FlattenMode = modeValue === "full" ? "full" : "forms";

  const file = picker.files[0];
  const processing = job.isProcessing;
  const total = file?.pages ?? 0;
  const disabled = processing || !file;

  const modeOptions = [
    { value: "forms", label: t("Isian formulir", "Form fields") },
    { value: "full", label: t("Ratakan penuh", "Full flatten") },
  ];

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

  function handleProcess() {
    if (!file || disabled) return;

    void job.run(async (signal, report) => {
      const result = await flattenPdf(file.file, mode, report, signal);

      const details: string[] = [];
      if (result.fields > 0) {
        details.push(
          t(
            `${formatCount(result.fields)} isian formulir diratakan`,
            `${formatCount(result.fields)} form fields flattened`,
          ),
        );
      }
      if (result.annotations > 0) {
        details.push(
          t(
            `${formatCount(result.annotations)} anotasi dihapus`,
            `${formatCount(result.annotations)} annotations removed`,
          ),
        );
      }
      if (result.removedTransparency > 0) {
        details.push(
          t(
            `${formatCount(result.removedTransparency)} transparansi disederhanakan`,
            `${formatCount(result.removedTransparency)} transparency states simplified`,
          ),
        );
      }

      const note =
        details.length > 0
          ? `${details.join(". ")}.`
          : t(
              "Tidak ada isian formulir yang ditemukan. PDF disalin apa adanya.",
              "No form fields were found. The PDF was copied as-is.",
            );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("rata", "flattened")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note,
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(total) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Mode", "Mode"),
          value:
            mode === "full"
              ? t("Ratakan penuh", "Full flatten")
              : t("Isian formulir", "Form fields"),
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Mode", "Mode"), value: "-" },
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
                  <Layers className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Jadikan isian formulir dan anotasi menyatu dengan halaman, sehingga tidak bisa diubah lagi.",
                    "Turn form fields and annotations into page content so they can no longer be edited.",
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
                    "Mode isian formulir mempertahankan tautan dan komentar. Mode ratakan penuh juga menghapus anotasi lain dan transparansi halaman.",
                    "Form field mode keeps links and comments. Full flatten also removes other annotations and page transparency.",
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
              <Fieldset
                legend={t("Mode perataan", "Flatten mode")}
                hint={t(
                  "Pilih seberapa jauh PDF diratakan sebelum diunduh.",
                  "Choose how far the PDF gets flattened before download.",
                )}
              >
                <RadioChips
                  name="flatten-mode"
                  label={t("Mode perataan", "Flatten mode")}
                  value={mode}
                  options={modeOptions}
                  onChange={(value) => {
                    setModeValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              {mode === "full" ? (
                <div className="mt-4">
                  <Alert
                    tone="info"
                    title={t("Ratakan penuh bersifat permanen", "Full flatten is permanent")}
                  >
                    {t(
                      "Anotasi, tautan, komentar, dan transparansi akan dihapus dari PDF hasil. Simpan file asli bila masih membutuhkannya.",
                      "Annotations, links, comments, and transparency are removed from the result. Keep the original file if you still need them.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Meratakan PDF", "Flattening PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Ratakan PDF", "Flatten PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "PDF asli tidak diubah. Hasil memakai nama yang sama dengan akhiran -utilo.",
                    "The original PDF is not changed. The result reuses the name with a -utilo suffix.",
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

      {file && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t(
            `${formatCount(total)} halaman`,
            `${formatCount(total)} pages`,
          )}
          buttonLabel={t("Ratakan PDF", "Flatten PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
