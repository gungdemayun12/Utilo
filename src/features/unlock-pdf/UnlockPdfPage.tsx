import { Eye, EyeOff, Info, LockOpen } from "lucide-react";
import { useMemo, useState, useCallback } from "react";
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
import { Button } from "../../components/ui/Button";
import { Field, controlClass } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { unlockPdf } from "../../lib/pdf/unlock";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";
import type { ResultFile } from "../../lib/types";

export function UnlockPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("unlock-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits, { allowLocked: true }),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const file = picker.files[0];
  const processing = job.isProcessing;
  const disabled = processing || !file || password.length === 0;

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleProcess() {
    if (disabled) return;
    void job.run(async (signal, report) => {
      const blob = await unlockPdf(file.file, password, report, signal);
      return {
        name: sanitizeFileName(`${baseName(file.name)}-terbuka.pdf`),
        blob,
        afterBytes: blob.size,
        beforeBytes: file.size,
        note: t("Password berhasil dihapus dari PDF.", "Password successfully removed from PDF."),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: file.pages ? formatCount(file.pages) : "-" },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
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
                title={file ? t("Ganti PDF", "Replace PDF") : t("Tarik PDF terkunci ke sini", "Drop a locked PDF here")}
                hint={file ? t("Pilih file lain untuk mengganti.", "Choose another file to replace.") : t("Atau pilih dari perangkat.", "Or pick from your device.")}
                buttonLabel={file ? t("Ganti file", "Replace file") : t("Pilih PDF", "Select PDF")}
              />
              <div className="mt-4 space-y-2">
                <ErrorAlerts errors={picker.errors} onDismiss={picker.clearErrors} />
              </div>
              {file && (
                <div className="mt-5">
                  <FileList files={picker.files} label={t("File terpilih", "Selected file")} onRemove={(id) => { job.reset(); picker.removeFile(id); }} disabled={processing} />
                </div>
              )}
            </div>

            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <h2 className="text-[15px] font-medium text-paper-900">{t("Masukkan password", "Enter password")}</h2>
              <p className="mt-1 text-xs leading-relaxed text-paper-600">
                {t("Masukkan password yang digunakan untuk mengunci PDF ini.", "Enter the password that was used to lock this PDF.")}
              </p>
              <div className="mt-4">
                <Field id="pdf-pw" label={t("Password PDF", "PDF password")}>
                  <div className="relative">
                    <input
                      id="pdf-pw"
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter" && !disabled) handleProcess(); }}
                      placeholder={t("Masukkan password...", "Enter password...")}
                      disabled={processing}
                      className={`${controlClass} pr-11`}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-500 hover:text-paper-800"
                      aria-label={showPw ? t("Sembunyikan", "Hide") : t("Tampilkan", "Show")}
                    >
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
              </div>
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t("Masukkan password yang benar untuk membuka PDF. Hasil disimpan sebagai salinan PDF tanpa password.", "Enter the correct password to unlock the PDF. The output is saved as a copy without a password.")}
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
                <JobProgress value={job.progress.value} label={t("Membuka proteksi", "Removing protection")} detail={job.progress.label} onCancel={job.cancel} />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled} icon={<LockOpen className="h-4 w-4" aria-hidden="true" />}>
                  {t("Hapus Password", "Remove Password")}
                </Button>
              )}
              {!file ? (
                <WorkbenchNote>{t("Pilih satu PDF terkunci untuk mulai.", "Select a locked PDF to start.")}</WorkbenchNote>
              ) : !password ? (
                <WorkbenchNote>{t("Masukkan password PDF terlebih dahulu.", "Enter the PDF password first.")}</WorkbenchNote>
              ) : (
                <WorkbenchNote>{t("Hasil PDF tidak akan memiliki password.", "The resulting PDF will have no password.")}</WorkbenchNote>
              )}
              {job.error && (
                <div className="mt-4"><ErrorAlerts errors={[job.error]} onDismiss={job.reset} /></div>
              )}
            </AsideBlock>
          </>
        }
        result={
          job.result ? (
            <ResultCard result={job.result} onAgain={job.reset} onClear={job.reset} />
          ) : null
        }
      />
      {file && password && !processing && !job.result && (
        <StickyActionBar
          countLabel={
            file.pages
              ? t(`${formatCount(file.pages)} halaman`, `${formatCount(file.pages)} pages`)
              : formatBytes(file.size)
          }
          buttonLabel={t("Hapus Password", "Remove Password")}
          onClick={handleProcess}
          disabled={disabled}
        />
      )}
    </ToolPage>
  );
}
