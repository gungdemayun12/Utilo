import { Eye, EyeOff, Info, Lock } from "lucide-react";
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
import { protectPdf } from "../../lib/pdf/protect";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";
import type { ResultFile } from "../../lib/types";

function passwordStrength(pw: string): { label: string; color: string; width: string } {
  if (pw.length === 0) return { label: "", color: "bg-paper-200", width: "0%" };
  if (pw.length < 6) return { label: "Lemah", color: "bg-red-400", width: "33%" };
  if (pw.length < 10) return { label: "Sedang", color: "bg-yellow-400", width: "66%" };
  return { label: "Kuat", color: "bg-green-500", width: "100%" };
}

export function LockPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("lock-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback((file: File) => buildPdfSource(file, limits), [limits]);
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const [userPw, setUserPw] = useState("");
  const [ownerPw, setOwnerPw] = useState("");
  const [showUser, setShowUser] = useState(false);
  const [showOwner, setShowOwner] = useState(false);

  const file = picker.files[0];
  const processing = job.isProcessing;
  const strength = passwordStrength(userPw);
  const disabled = processing || !file || userPw.length === 0;

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleProcess() {
    if (disabled) return;
    void job.run(async (signal, report) => {
      const blob = await protectPdf(file.file, userPw, ownerPw || userPw, report, signal);
      return {
        name: sanitizeFileName(`${baseName(file.name)}-terkunci.pdf`),
        blob,
        afterBytes: blob.size,
        beforeBytes: file.size,
        note: t("PDF berhasil dikunci dengan password.", "PDF successfully locked with a password."),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(file.pages ?? 0) },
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
                title={file ? t("Ganti PDF", "Replace PDF") : t("Tarik PDF ke sini", "Drop a PDF here")}
                hint={file ? t("Pilih file lain untuk mengganti PDF.", "Choose another file to replace.") : t("Atau pilih dari perangkat.", "Or pick from your device.")}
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
              <h2 className="text-[15px] font-medium text-paper-900">{t("Atur password", "Set password")}</h2>
              <p className="mt-1 text-xs leading-relaxed text-paper-600">
                {t("Password buka wajib diisi. Siapapun yang ingin membuka PDF ini harus memasukkan password tersebut.", "The open password is required. Anyone who wants to open this PDF must enter it.")}
              </p>

              <div className="mt-4 space-y-4">
                <Field id="user-pw" label={t("Password buka (wajib)", "Open password (required)")}>
                  <div className="relative">
                    <input
                      id="user-pw"
                      type={showUser ? "text" : "password"}
                      value={userPw}
                      onChange={(e) => setUserPw(e.target.value)}
                      placeholder={t("Masukkan password...", "Enter password...")}
                      disabled={processing}
                      className={`${controlClass} pr-11`}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowUser((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-500 hover:text-paper-800"
                      aria-label={showUser ? t("Sembunyikan", "Hide") : t("Tampilkan", "Show")}
                    >
                      {showUser ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {userPw.length > 0 && (
                    <div className="mt-2">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper-200">
                        <div className={`h-full rounded-full transition-all duration-300 ${strength.color}`} style={{ width: strength.width }} />
                      </div>
                      <p className="mt-1 text-[11px] text-paper-600">{strength.label}</p>
                    </div>
                  )}
                </Field>

                <Field id="owner-pw" label={t("Password pemilik (opsional)", "Owner password (optional)")} hint={t("Jika diisi, password ini dibutuhkan untuk mengedit atau mencetak PDF. Jika kosong, password buka juga dipakai sebagai password pemilik.", "If set, this password is needed to edit or print. If left empty, the open password is used.")}>
                  <div className="relative">
                    <input
                      id="owner-pw"
                      type={showOwner ? "text" : "password"}
                      value={ownerPw}
                      onChange={(e) => setOwnerPw(e.target.value)}
                      placeholder={t("Opsional...", "Optional...")}
                      disabled={processing}
                      className={`${controlClass} pr-11`}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOwner((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-500 hover:text-paper-800"
                      aria-label={showOwner ? t("Sembunyikan", "Hide") : t("Tampilkan", "Show")}
                    >
                      {showOwner ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
              </div>
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700" aria-hidden="true" />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Password yang sama diperlukan untuk membuka PDF hasilnya. Simpan password di password manager karena tidak bisa dipulihkan.",
                    "The same password is required to open the resulting PDF. Store it in a password manager because it cannot be recovered.",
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
                <JobProgress value={job.progress.value} label={t("Mengunci PDF", "Locking PDF")} detail={job.progress.label} onCancel={job.cancel} />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled} icon={<Lock className="h-4 w-4" aria-hidden="true" />}>
                  {t("Kunci PDF", "Lock PDF")}
                </Button>
              )}
              {!file ? (
                <WorkbenchNote>{t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}</WorkbenchNote>
              ) : !userPw ? (
                <WorkbenchNote>{t("Isi password buka terlebih dahulu.", "Enter the open password first.")}</WorkbenchNote>
              ) : (
                <WorkbenchNote>{t("PDF akan dikunci. Simpan password di tempat aman.", "PDF will be locked. Store the password somewhere safe.")}</WorkbenchNote>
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
      {file && userPw && !processing && !job.result && (
        <StickyActionBar
          countLabel={t(`${formatCount(file.pages ?? 0)} halaman`, `${formatCount(file.pages ?? 0)} pages`)}
          buttonLabel={t("Kunci PDF", "Lock PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      )}
    </ToolPage>
  );
}
