import { FileText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import {
  Field,
  Fieldset,
  RadioChips,
  SelectInput,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useFilePicker } from "../../hooks/useFilePicker";
import { useJob } from "../../hooks/useJob";
import { buildPdfSource } from "../../lib/files/source";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName } from "../../lib/format/names";
import { compressPdf, type CompressPdfMode } from "../../lib/pdf/write";
import type { ResultFile } from "../../lib/types";
import { getDeviceLimits } from "../../lib/validation/limits";
import { PDF_ACCEPT, totalBytes } from "../../lib/validation/files";

export function CompressPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("compress-pdf", locale);
  const limits = useMemo(() => getDeviceLimits(), []);
  const picker = useFilePicker({
    multiple: false,
    maxFiles: 1,
    build: (file) => buildPdfSource(file, limits),
  });
  const job = useJob<ResultFile>();

  const [targetValue, setTargetValue] = useState("512000");
  const [customTarget, setCustomTarget] = useState("");
  const [mode, setMode] = useState<CompressPdfMode>("balanced");
  const [outputBase, setOutputBase] = useState("");

  const modeDescription: Record<CompressPdfMode, string> = {
    sharp: t(
      "Paling tajam. Halaman dirender 1,5x lalu disimpan sebagai gambar. Cocok untuk dokumen yang perlu dibaca jelas.",
      "Sharpest quality. Pages are rendered at 1.5x and saved as images. Suitable for documents that need crisp legibility.",
    ),
    balanced: t(
      "Keseimbangan ukuran dan ketajaman. Pilihan aman untuk portal kampus, CPNS, dan lamaran.",
      "Balanced size and clarity. A safe choice for campus portals, official forms, and job applications.",
    ),
    small: t(
      "Hasil paling kecil. Teks masih terbaca di layar, tetapi detail halus bisa hilang.",
      "Smallest file size. Text remains readable on screen, though fine details may soften.",
    ),
    text: t(
      "Teks tetap bisa dipilih dan dicari. Penurunan ukuran biasanya lebih kecil.",
      "Text remains selectable and searchable. Size reduction is usually smaller.",
    ),
  };

  const file = picker.files[0];
  const fileSize = file?.size ?? 0;

  const targetOptions = [
    { value: "204800", label: "200 KB", disabled: Boolean(file && 204800 >= fileSize) },
    { value: "512000", label: "500 KB", disabled: Boolean(file && 512000 >= fileSize) },
    { value: "1048576", label: "1 MB", disabled: Boolean(file && 1048576 >= fileSize) },
    { value: "2097152", label: "2 MB", disabled: Boolean(file && 2097152 >= fileSize) },
    { value: "custom", label: t("Kustom", "Custom") },
  ];

  useEffect(() => {
    if (!file || targetValue === "custom") return;
    const numeric = Number(targetValue);
    if (!Number.isFinite(numeric) || numeric < fileSize) return;

    const presetsDesc = [2097152, 1048576, 512000, 204800];
    const bestPreset = presetsDesc.find((bytes) => bytes < fileSize);
    setTargetValue(bestPreset ? String(bestPreset) : "custom");
  }, [file, fileSize, targetValue]);

  const minCustomKb = file && fileSize <= 50 * 1024 ? 10 : 50;
  const maxCustomKb = file
    ? Math.max(minCustomKb, Math.floor((fileSize - 1) / 1024))
    : 50 * 1024;

  const customKb = Number(customTarget);
  const customValid =
    targetValue !== "custom" ||
    (customTarget.trim() !== "" &&
      Number.isFinite(customKb) &&
      customKb >= minCustomKb &&
      customKb <= 50 * 1024 &&
      (!file || Math.round(customKb * 1024) < fileSize));

  const targetBytes =
    targetValue === "custom"
      ? customValid
        ? Math.round(customKb * 1024)
        : undefined
      : Number(targetValue);

  const processing = job.isProcessing;
  const targetExceedsInput =
    file !== undefined && targetBytes !== undefined && targetBytes >= file.size;
  const disabled = processing || !file || !customValid || targetExceedsInput;

  function invalidate() {
    if (job.status === "done" || job.status === "error" || job.status === "cancelled") {
      job.reset();
    }
  }

  async function handleFiles(files: File[]) {
    job.reset();
    await picker.addFiles(files);
  }

  function handleRemove(id: string) {
    job.reset();
    picker.removeFile(id);
  }

  function handleProcess() {
    if (!file || !targetBytes || disabled) return;
    const fallbackName = `${baseName(file.file.name)}-utilo`;
    const outputName = sanitizeFileName(
      `${outputBase.trim() || fallbackName}.pdf`,
    );

    void job.run(async (signal, report) => {
      const result = await compressPdf(file.file, {
        mode,
        targetBytes,
        signal,
        onProgress: report,
      });

      let note: string | undefined;
      if (result.usedOriginal) {
        note = t(
          `PDF ini sudah cukup kecil (${formatBytes(file.size)}). Kompres tidak menghasilkan file yang lebih kecil, jadi file asli dipakai apa adanya.`,
          `This PDF is already compact (${formatBytes(file.size)}). Compression did not produce a smaller file, so the original is kept as-is.`,
        );
      } else if (result.targetMet === false) {
        note = t(
          `Target ${formatBytes(targetBytes)} belum tercapai. Ini hasil terkecil yang bisa dibuat. Coba mode Kecil atau target yang lebih besar.`,
          `Target ${formatBytes(targetBytes)} was not reached. This is the smallest output we could build. Try Small mode or a larger target.`,
        );
      }

      return {
        name: outputName,
        blob: result.blob,
        beforeBytes: file.size,
        afterBytes: result.blob.size,
        targetBytes,
        targetMet: result.targetMet,
        note,
      } satisfies ResultFile;
    });
  }

  const summaryItems = file
    ? [
        { label: "File", value: file.name, title: file.name },
        { label: t("Halaman", "Pages"), value: `${file.pages ?? 0}` },
        { label: t("Ukuran", "Size"), value: formatBytes(file.size) },
        {
          label: "Target",
          value: targetBytes ? formatBytes(targetBytes) : t("Belum valid", "Invalid"),
        },
      ]
    : [
        { label: "File", value: t("Belum ada", "None") },
        { label: t("Halaman", "Pages"), value: "-" },
        { label: t("Ukuran", "Size"), value: "-" },
        { label: "Target", value: targetBytes ? formatBytes(targetBytes) : "-" },
      ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept={PDF_ACCEPT}
                onFiles={(files) => void handleFiles(files)}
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
                  <FileText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(
                    "PDF asli tidak diubah. Hasil bisa diunduh setelah proses selesai.",
                    "Your original PDF is never modified. You can download the output once finished.",
                  )}
                </p>
              )}
            </div>

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <p className="text-sm font-medium text-paper-900">
                {t("Ukuran target yang sering dipakai", "Common target sizes")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-paper-600">
                {t(
                  "200 KB dan 500 KB untuk portal kampus. 1 MB dan 2 MB untuk formulir CPNS, beasiswa, dan lamaran kerja. Selalu cocokkan dengan batas di portal tujuan.",
                  "200 KB and 500 KB fit most campus portals. 1 MB and 2 MB fit government, scholarship, and job forms. Always match the destination portal limit.",
                )}
              </p>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList items={summaryItems} />

            <AsideBlock>
              <Fieldset legend={t("Ukuran target", "Target size")}>
                <RadioChips
                  name="target"
                  label={t("Ukuran target", "Target size")}
                  value={targetValue}
                  options={targetOptions}
                  onChange={(value) => {
                    setTargetValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
                {targetValue === "custom" ? (
                  <div className="mt-3">
                    <Field
                      id="custom-target"
                      label={t("Target kustom dalam KB", "Custom target in KB")}
                      hint={
                        file
                          ? t(
                              `Antara ${formatCount(minCustomKb)} KB dan ${formatCount(maxCustomKb)} KB (di bawah ukuran file ${formatBytes(file.size)}).`,
                              `Between ${formatCount(minCustomKb)} KB and ${formatCount(maxCustomKb)} KB (below file size ${formatBytes(file.size)}).`,
                            )
                          : t(
                              "Antara 50 KB dan 51.200 KB.",
                              "Between 50 KB and 51,200 KB.",
                            )
                      }
                      error={
                        customTarget.trim() !== "" && !customValid
                          ? file && Number.isFinite(customKb) && Math.round(customKb * 1024) >= file.size
                            ? t(
                                `Target harus di bawah ukuran file asli (${formatBytes(file.size)}).`,
                                `Target must be smaller than the original file size (${formatBytes(file.size)}).`,
                              )
                            : t(
                                `Masukkan angka ${formatCount(minCustomKb)} sampai ${formatCount(maxCustomKb)}.`,
                                `Enter a number from ${formatCount(minCustomKb)} to ${formatCount(maxCustomKb)}.`,
                              )
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-2">
                        <TextInput
                          id="custom-target"
                          type="number"
                          inputMode="numeric"
                          min={minCustomKb}
                          max={maxCustomKb}
                          step={10}
                          value={customTarget}
                          onChange={(event) => {
                            setCustomTarget(event.target.value);
                            invalidate();
                          }}
                          placeholder={String(Math.min(500, maxCustomKb))}
                          disabled={processing}
                          aria-invalid={!customValid}
                        />
                        <span className="num text-sm text-paper-600">KB</span>
                      </div>
                    </Field>
                  </div>
                ) : null}
              </Fieldset>

              {targetExceedsInput && file ? (
                <div className="mt-3">
                  <Alert
                    tone="warning"
                    title={t("Target lebih besar dari file", "Target larger than file")}
                  >
                    {t(
                      `Target ${formatBytes(targetBytes ?? 0)} tidak lebih kecil dari file (${formatBytes(file.size)}). Kompres hanya bisa mengecilkan ukuran, jadi pilih target di bawah ukuran file.`,
                      `Target ${formatBytes(targetBytes ?? 0)} is not smaller than the file (${formatBytes(file.size)}). Compression can only reduce size, so pick a target below the file size.`,
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Field
                id="compress-mode"
                label={t("Mode kompres", "Compression mode")}
                hint={modeDescription[mode]}
              >
                <SelectInput
                  id="compress-mode"
                  value={mode}
                  onChange={(event) => {
                    setMode(event.target.value as CompressPdfMode);
                    invalidate();
                  }}
                  disabled={processing}
                >
                  <option value="balanced">{t("Seimbang", "Balanced")}</option>
                  <option value="sharp">{t("Tajam", "Sharp")}</option>
                  <option value="small">{t("Kecil", "Small")}</option>
                  <option value="text">{t("Pertahankan teks", "Keep text")}</option>
                </SelectInput>
              </Field>

              {mode !== "text" ? (
                <div className="mt-3">
                  <Alert
                    tone="warning"
                    title={t("Teks tidak lagi bisa dipilih", "Text will not be selectable")}
                  >
                    {t(
                      "Mode ini mengubah halaman menjadi gambar. Kamu tetap bisa membaca hasilnya, tetapi teks tidak bisa dicari atau disalin.",
                      "This mode renders pages as images. You can still read the document, but text cannot be searched or copied.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <AsideBlock>
              <Field
                id="output-name"
                label={t("Nama file hasil", "Output file name")}
                hint={t(
                  "Tanpa .pdf. Jika kosong, Utilo memakai nama asli ditambah -utilo.",
                  "Without .pdf. If blank, Utilo uses the original name with -utilo.",
                )}
              >
                <TextInput
                  id="output-name"
                  value={outputBase}
                  onChange={(event) => {
                    setOutputBase(event.target.value);
                    invalidate();
                  }}
                  placeholder={
                    file ? `${baseName(file.name)}-utilo` : t("laporan-utilo", "report-utilo")
                  }
                  disabled={processing}
                />
              </Field>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Mengompres PDF", "Compressing PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Kompres PDF", "Compress PDF")}
                </Button>
              )}

              {!file ? (
                <WorkbenchNote>
                  {t("Pilih satu PDF untuk mulai.", "Select a PDF to start.")}
                </WorkbenchNote>
              ) : !customValid ? (
                <WorkbenchNote>
                  {t("Perbaiki target kustom terlebih dahulu.", "Fix the custom target first.")}
                </WorkbenchNote>
              ) : targetExceedsInput ? (
                <WorkbenchNote>
                  {t(
                    "Target harus lebih kecil dari ukuran file asli. Pilih target di bawah ukuran file.",
                    "The target must be smaller than the original file size. Pick a target below the file size.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "File asli tidak diubah. Hasil bisa diunduh setelah proses selesai.",
                    "Original file is unchanged. Output can be downloaded once finished.",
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
          job.result ? (
            <ResultCard
              result={job.result}
              onAgain={job.reset}
              onClear={job.reset}
            />
          ) : null
        }
      />

      {file && !processing && !job.result ? (
        <StickyActionBar
          countLabel={`${file.name} / ${formatBytes(file.size)}`}
          buttonLabel={t("Kompres PDF", "Compress PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}

      {picker.files.length > 0 ? (
        <p className="num mt-4 text-[11px] text-paper-500">
          {t(
            `Total file terpilih: ${formatBytes(totalBytes(picker.files))}`,
            `Total selected: ${formatBytes(totalBytes(picker.files))}`,
          )}
        </p>
      ) : null}
    </ToolPage>
  );
}
