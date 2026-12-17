import { Hash, ShieldCheck } from "lucide-react";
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
import { Field, Fieldset, RadioChips, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { usePdfThumbs } from "../../hooks/usePdfThumbs";
import { useStoredState } from "../../hooks/useStoredState";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import type { Locale } from "../../lib/i18n/locale";
import {
  addPdfPageNumbers,
  type PageNumberFormat,
  type PageNumberPosition,
} from "../../lib/pdf/edit";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT } from "../../lib/validation/files";

const SIZE_OPTIONS = [
  { value: "9", label: "9 pt" },
  { value: "10", label: "10 pt" },
  { value: "11", label: "11 pt" },
  { value: "12", label: "12 pt" },
  { value: "14", label: "14 pt" },
];

const MARGIN_OPTIONS = [
  { value: "24", label: "24 pt" },
  { value: "36", label: "36 pt" },
  { value: "48", label: "48 pt" },
  { value: "60", label: "60 pt" },
];

function previewLabel(
  format: PageNumberFormat,
  value: number,
  total: number,
  locale: Locale,
): string {
  if (format === "page-number") {
    return locale === "en" ? `Page ${value}` : `Halaman ${value}`;
  }
  if (format === "number-of-total") return `${value} / ${total}`;
  return String(value);
}

const PREVIEW_POSITION: Record<PageNumberPosition, string> = {
  "bottom-center": "bottom-[8%] left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-[8%] right-[7%]",
  "top-right": "top-[8%] right-[7%]",
};

export function PageNumbersPage() {
  const { locale, t } = useLocale();
  const tool = getTool("page-numbers", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const build = useCallback(
    (file: File) => buildPdfSource(file, limits),
    [limits],
  );
  const picker = useFilePicker({ multiple: false, maxFiles: 1, build });
  const job = useJob<ResultFile>();

  const positionOptions = [
    { value: "bottom-center", label: t("Bawah tengah", "Bottom center") },
    { value: "bottom-right", label: t("Bawah kanan", "Bottom right") },
    { value: "top-right", label: t("Atas kanan", "Top right") },
  ];

  const formatOptions = [
    { value: "number", label: "1" },
    { value: "page-number", label: t("Halaman 1", "Page 1") },
    { value: "number-of-total", label: "1 / N" },
  ];

  const [position, setPosition] = useStoredState<PageNumberPosition>(
    "utilo:page-numbers:position",
    "bottom-center",
  );
  const [format, setFormat] = useStoredState<PageNumberFormat>(
    "utilo:page-numbers:format",
    "number",
  );
  const [startAtInput, setStartAtInput] = useStoredState<string>(
    "utilo:page-numbers:start",
    "1",
  );
  const [fontSize, setFontSize] = useStoredState<string>(
    "utilo:page-numbers:size",
    "11",
  );
  const [margin, setMargin] = useStoredState<string>(
    "utilo:page-numbers:margin",
    "36",
  );

  const file = picker.files[0];
  const preview = usePdfThumbs(file, 1);
  const processing = job.isProcessing;

  const startAt = Number(startAtInput);
  const startAtValid =
    startAtInput.trim() !== "" &&
    Number.isFinite(startAt) &&
    Number.isInteger(startAt) &&
    startAt >= 1 &&
    startAt <= 10000;

  const disabled = processing || !file || !startAtValid;
  const total = file?.pages ?? 0;
  const lastLabel = previewLabel(
    format,
    total + (startAtValid ? startAt : 1) - 1,
    total + (startAtValid ? startAt : 1) - 1,
    locale,
  );
  const firstLabel = previewLabel(
    format,
    startAtValid ? startAt : 1,
    total + (startAtValid ? startAt : 1) - 1,
    locale,
  );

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
      const result = await addPdfPageNumbers(
        file.file,
        {
          position,
          format,
          startAt,
          fontSize: Number(fontSize),
          margin: Number(margin),
        },
        report,
        signal,
      );

      return {
        name: sanitizeFileName(
          `${baseName(file.name)}-${t("bernomor", "numbered")}.pdf`,
        ),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `Nomor ${firstLabel} sampai ${lastLabel} ditambahkan ke ${formatCount(
            result.pages,
          )} halaman.`,
          `Numbers ${firstLabel} through ${lastLabel} added to ${formatCount(
            result.pages,
          )} pages.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: formatCount(total) },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: t("Posisi", "Position"),
          value: positionOptions.find((item) => item.value === position)?.label ?? "-",
        },
        { label: t("Mulai", "Start"), value: startAtValid ? String(startAt) : "-" },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: t("Posisi", "Position"), value: t("Bawah tengah", "Bottom center") },
        { label: t("Mulai", "Start"), value: "1" },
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
                  <Hash className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "Nomor ditambahkan sebagai teks baru. Isi halaman tidak diubah.",
                    "Numbers are added as text overlays. Existing page contents stay unchanged.",
                  )}
                </p>
              )}
            </div>

            {file && preview.thumbs[0] ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h3 className="text-sm font-medium text-paper-900">
                  {t("Pratinjau posisi", "Position preview")}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-paper-600">
                  {t(
                    "Perkiraan posisi nomor pada halaman pertama.",
                    "Approximate number placement on the first page.",
                  )}
                </p>
                <div className="mx-auto mt-4 w-full max-w-[280px]">
                  <div className="relative overflow-hidden rounded-[6px] border border-paper-200 bg-white">
                    <img
                      src={preview.thumbs[0].dataUrl}
                      alt={t("Halaman pertama", "First page")}
                      width={preview.thumbs[0].width}
                      height={preview.thumbs[0].height}
                      className="block h-auto w-full"
                    />
                    <span
                      className={`num pointer-events-none absolute rounded-[2px] bg-white/85 px-1 text-[10px] text-[#191815] ${PREVIEW_POSITION[position]}`}
                    >
                      {firstLabel}
                    </span>
                  </div>
                </div>
                {startAtValid && total > 0 ? (
                  <p className="num mt-3 text-center text-[11px] text-paper-600">
                    {t("Halaman terakhir", "Last page")}: {lastLabel}
                  </p>
                ) : null}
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
                    "Nomor lama yang sudah tercetak di dokumen tidak dihapus. Periksa hasil sebelum dikirim.",
                    "Existing numbers already printed on the document are not removed. Inspect the output before sharing.",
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
                  name="number-position"
                  label={t("Posisi", "Position")}
                  value={position}
                  options={positionOptions}
                  onChange={(value) => {
                    setPosition(value as PageNumberPosition);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend="Format">
                <RadioChips
                  name="number-format"
                  label="Format"
                  value={format}
                  options={formatOptions}
                  onChange={(value) => {
                    setFormat(value as PageNumberFormat);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Field
                  id="number-start"
                  label={t("Nomor awal", "Starting number")}
                  hint={t(
                    "Halaman pertama akan memakai nomor ini.",
                    "The first page will start with this number.",
                  )}
                  error={
                    startAtInput.trim() !== "" && !startAtValid
                      ? t(
                          "Masukkan angka bulat 1 sampai 10.000.",
                          "Enter a whole number from 1 to 10,000.",
                        )
                      : undefined
                  }
                >
                  <TextInput
                    id="number-start"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={10000}
                    value={startAtInput}
                    onChange={(event) => {
                      setStartAtInput(event.target.value);
                      invalidate();
                    }}
                    disabled={processing}
                    aria-invalid={!startAtValid}
                  />
                </Field>
              </div>
            </AsideBlock>

            <AsideBlock>
              <Fieldset legend={t("Ukuran teks", "Font size")}>
                <RadioChips
                  name="number-size"
                  label={t("Ukuran teks", "Font size")}
                  value={fontSize}
                  options={SIZE_OPTIONS}
                  onChange={(value) => {
                    setFontSize(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Jarak dari tepi", "Edge margin")}>
                  <RadioChips
                    name="number-margin"
                    label={t("Jarak dari tepi", "Edge margin")}
                    value={margin}
                    options={MARGIN_OPTIONS}
                    onChange={(value) => {
                      setMargin(value);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menambahkan nomor", "Adding page numbers")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Tambah nomor", "Add page numbers")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : !startAtValid ? (
                <WorkbenchNote>
                  {t("Perbaiki nomor awal terlebih dahulu.", "Fix the starting number first.")}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    `Nomor berlaku untuk semua ${formatCount(total)} halaman.`,
                    `Numbers apply to all ${formatCount(total)} pages.`,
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
            `${formatCount(total)} halaman / mulai ${startAtValid ? startAt : "-"}`,
            `${formatCount(total)} pages / start ${startAtValid ? startAt : "-"}`,
          )}
          buttonLabel={t("Tambah nomor", "Add page numbers")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
