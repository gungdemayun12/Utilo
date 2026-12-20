import { FileText, Info } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { getTool, type ToolId } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildDocSource } from "../../lib/files/source";
import { formatBytes } from "../../lib/format/bytes";
import type { ProgressFn, ResultFile } from "../../lib/types";
import type { DocKind, SourceFile } from "../../lib/validation/files";
import { Dropzone } from "../files/Dropzone";
import { FileList } from "../files/FileList";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { ErrorAlerts } from "./ErrorAlerts";
import { JobProgress } from "./JobProgress";
import { ResultCard } from "./ResultCard";
import { StickyActionBar } from "./StickyActionBar";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "./ToolWorkbench";
import { ToolPage } from "./ToolPage";

export type DocumentRunOutput = {
  result: ResultFile;
  preview?: { label: string; text: string };
};

type SummaryItem = { label: string; value: string; title?: string };

export type DocumentToolProps = {
  toolId: ToolId;
  docKind: DocKind;
  accept: string;
  actionLabel: string;
  processingLabel: string;
  dropTitle: string;
  dropTitleSelected: string;
  dropHint: string;
  dropHintSelected: string;
  buttonLabel: string;
  buttonLabelSelected?: string;
  fileNote?: ReactNode;
  warningNote?: ReactNode;
  sideNote?: ReactNode | ((file: SourceFile | null) => ReactNode);
  renderOptions?: (file: SourceFile | null, disabled: boolean) => ReactNode;
  renderSummary?: (
    file: SourceFile | null,
    defaults: SummaryItem[],
  ) => SummaryItem[];
  onRun: (
    file: SourceFile,
    report: ProgressFn,
    signal: AbortSignal,
  ) => Promise<DocumentRunOutput>;
  onFileChange?: (file: SourceFile | null) => void;
  canRun?: (file: SourceFile | null) => boolean;
  runDisabledReason?: string;
  countLabel: (file: SourceFile) => string;
};

export function DocumentTool({
  toolId,
  docKind,
  accept,
  actionLabel,
  processingLabel,
  dropTitle,
  dropTitleSelected,
  dropHint,
  dropHintSelected,
  buttonLabel,
  buttonLabelSelected,
  fileNote,
  warningNote,
  sideNote,
  renderOptions,
  renderSummary,
  onRun,
  onFileChange,
  canRun,
  runDisabledReason,
  countLabel,
}: DocumentToolProps) {
  const { locale, t } = useLocale();
  const tool = getTool(toolId, locale);
  const build = useCallback(
    (file: File) => buildDocSource(file, docKind),
    [docKind],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<DocumentRunOutput>();

  const file = picker.files[0] ?? null;
  const processing = job.isProcessing;
  const blocked = file ? Boolean(canRun && !canRun(file)) : false;
  const disabled = processing || !file || blocked;

  const changeRef = useRef(onFileChange);
  useEffect(() => {
    changeRef.current = onFileChange;
  });
  useEffect(() => {
    changeRef.current?.(file);
  }, [file]);

  const defaults = useMemo<SummaryItem[]>(
    () => [
      {
        label: t("File", "File"),
        value: file ? file.name : t("Belum ada", "None"),
        title: file?.name,
      },
      {
        label: t("Jenis", "Type"),
        value: file?.detail ?? "-",
      },
      {
        label: t("Ukuran", "Size"),
        value: file ? formatBytes(file.size) : "-",
      },
    ],
    [file, t],
  );

  const summaryItems = renderSummary
    ? renderSummary(file, defaults)
    : defaults;

  async function handleFiles(incoming: File[]) {
    job.reset();
    await picker.addFiles(incoming);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleRun() {
    if (!file || disabled) return;
    void job.run(async (signal, report) => onRun(file, report, signal));
  }

  const optionsDisabled = processing;
  const optionsNode = renderOptions
    ? renderOptions(file, optionsDisabled)
    : null;
  const resolvedSideNote =
    typeof sideNote === "function" ? sideNote(file) : sideNote;
  const result = job.result;

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div
              data-workbench-preview
              className="rounded-panel border border-paper-300 bg-surface p-4 shadow-card md:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-paper-200 pb-3">
                <p className="num text-[10px] uppercase tracking-[0.1em] text-accent-700">
                  {t("01 / Berkas", "01 / File")}
                </p>
                <p className="num text-[10px] text-paper-500">
                  {file ? file.detail : t("Satu file", "One file")}
                </p>
              </div>
              <Dropzone
                accept={accept}
                onFiles={(incoming) => void handleFiles(incoming)}
                disabled={processing || picker.isReading}
                compact={Boolean(file)}
                title={file ? dropTitleSelected : dropTitle}
                hint={file ? dropHintSelected : dropHint}
                buttonLabel={
                  file
                    ? (buttonLabelSelected ?? t("Ganti file", "Replace file"))
                    : buttonLabel
                }
              />

              <div className="mt-4 space-y-2">
                <ErrorAlerts
                  errors={picker.errors}
                  onDismiss={picker.clearErrors}
                />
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
              ) : fileNote ? (
                <p className="mt-4 flex gap-2 text-xs leading-relaxed text-paper-600">
                  <FileText
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{fileNote}</span>
                </p>
              ) : null}
            </div>

            {warningNote ? (
              <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
                <div className="flex items-start gap-3">
                  <Info
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                    aria-hidden="true"
                  />
                  <div className="text-xs leading-relaxed text-paper-600">
                    {warningNote}
                  </div>
                </div>
              </div>
            ) : null}
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan file", "File summary")}
              items={summaryItems}
            />

            {optionsNode ? (
              <AsideBlock>
                <div className="space-y-4">
                  <h2 className="text-sm font-medium text-paper-900">
                    {t("Pilihan", "Options")}
                  </h2>
                  {optionsNode}
                </div>
              </AsideBlock>
            ) : null}

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={processingLabel}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button
                  fullWidth
                  size="lg"
                  onClick={handleRun}
                  disabled={disabled}
                >
                  {actionLabel}
                </Button>
              )}

              {blocked && runDisabledReason ? (
                <p className="mt-3 text-xs leading-relaxed text-danger-500">
                  {runDisabledReason}
                </p>
              ) : null}

              {resolvedSideNote ? (
                <WorkbenchNote>{resolvedSideNote}</WorkbenchNote>
              ) : null}

              {job.error ? (
                <div className="mt-4">
                  <ErrorAlerts errors={[job.error]} onDismiss={job.reset} />
                </div>
              ) : null}

              {job.status === "cancelled" ? (
                <div className="mt-4">
                  <Alert
                    tone="info"
                    title={t("Diproses dihentikan", "Processing stopped")}
                  >
                    {t(
                      "File asli tetap ada dan bisa diproses ulang.",
                      "Your original file is untouched and can be processed again.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>
          </>
        }
        result={
          result ? (
            <div className="space-y-4">
              <ResultCard
                result={result.result}
                onAgain={job.reset}
                onClear={job.reset}
              />
              {result.preview ? (
                <div className="rounded-panel border border-paper-300 bg-surface p-5 shadow-card">
                  <h3 className="text-sm font-medium text-paper-900">
                    {result.preview.label}
                  </h3>
                  <pre className="mt-3 max-h-72 overflow-auto rounded-card border border-paper-200 bg-paper-50 p-3 font-mono text-[12px] leading-relaxed text-paper-800">
                    {result.preview.text}
                  </pre>
                </div>
              ) : null}
            </div>
          ) : null
        }
      />

      {file && !processing && !job.result && !blocked ? (
        <StickyActionBar
          countLabel={countLabel(file)}
          buttonLabel={actionLabel}
          onClick={handleRun}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
