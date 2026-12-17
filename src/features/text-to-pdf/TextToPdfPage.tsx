import { ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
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
  controlClass,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useJob } from "../../hooks/useJob";
import { useStoredState } from "../../hooks/useStoredState";
import { formatCount } from "../../lib/format/bytes";
import { sanitizeFileName } from "../../lib/format/names";
import { textToPdf, type TextToPdfResult } from "../../lib/pdf/textToPdf";
import type { ResultFile } from "../../lib/types";
import { PAPER_SIZES } from "../../lib/image/toPdf";

const MAX_CHARACTERS = 200_000;

const PAPER_OPTIONS = [
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

const FONT_OPTIONS = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Mono" },
];

const FONT_SIZE_OPTIONS = [
  { value: "10", label: "10" },
  { value: "11", label: "11" },
  { value: "12", label: "12" },
  { value: "14", label: "14" },
];

export function TextToPdfPage() {
  const { locale, t } = useLocale();
  const tool = getTool("text-to-pdf", locale);
  const job = useJob<ResultFile>();

  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [paperValue, setPaperValue] = useStoredState<string>(
    "utilo:text-to-pdf:paper",
    "a4",
  );
  const [fontValue, setFontValue] = useStoredState<string>(
    "utilo:text-to-pdf:font",
    "sans",
  );
  const [sizeValue, setSizeValue] = useStoredState<string>(
    "utilo:text-to-pdf:size",
    "12",
  );

  const paper = (
    paperValue === "f4" || paperValue === "letter" ? paperValue : "a4"
  ) as "a4" | "f4" | "letter";
  const fontFamily = (
    fontValue === "serif" || fontValue === "mono" ? fontValue : "sans"
  ) as "sans" | "serif" | "mono";
  const fontSize = Number(sizeValue) || 12;

  const processing = job.isProcessing;
  const trimmed = text.trim();
  const tooLong = text.length > MAX_CHARACTERS;
  const disabled = processing || trimmed.length === 0 || tooLong;

  const readingTime = useMemo(() => {
    const words = trimmed.length > 0 ? trimmed.split(/\s+/).length : 0;
    return words;
  }, [trimmed]);

  function invalidate() {
    if (
      job.status === "done" ||
      job.status === "error" ||
      job.status === "cancelled"
    ) {
      job.reset();
    }
  }

  function handleTextFile(incoming: File[]) {
    const file = incoming[0];
    if (!file) return;
    job.reset();
    setFileError(null);

    const isText =
      file.type.startsWith("text/") ||
      /\.(txt|md|csv|log)$/i.test(file.name);
    if (!isText) {
      setFileError(
        t(
          `"${file.name}" bukan file teks yang didukung. Gunakan .txt, .md, .csv, atau .log.`,
          `"${file.name}" is not a supported text file. Use .txt, .md, .csv, or .log.`,
        ),
      );
      return;
    }

    if (file.size === 0) {
      setFileError(
        t(`"${file.name}" kosong (0 byte).`, `"${file.name}" is empty (0 bytes).`),
      );
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFileError(
        t(
          `"${file.name}" terlalu besar. Batas file teks 2 MB.`,
          `"${file.name}" is too large. Text file limit is 2 MB.`,
        ),
      );
      return;
    }

    void file
      .text()
      .then((content) => {
        setText(content.slice(0, MAX_CHARACTERS));
        if (!title) setTitle(file.name.replace(/\.(txt|md|csv|log)$/i, ""));
      })
      .catch(() => {
        setFileError(
          t(`"${file.name}" gagal dibaca.`, `"${file.name}" could not be read.`),
        );
      });
  }

  function handleProcess() {
    if (disabled) return;

    void job.run(async (signal, report) => {
      const result: TextToPdfResult = await textToPdf(
        text,
        {
          paper,
          fontSize,
          margin: 56,
          lineSpacing: 1.45,
          fontFamily,
          signal,
        },
        report,
      );

      const stem = title.trim() || t("catatan", "note");

      return {
        name: sanitizeFileName(`${stem}.pdf`),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: t(
          `${formatCount(result.pages)} halaman, ${formatCount(result.lines)} baris${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} karakter disederhanakan` : ""}.`,
          `${formatCount(result.pages)} pages, ${formatCount(result.lines)} lines${result.replacedCharacters > 0 ? `, ${formatCount(result.replacedCharacters)} characters simplified` : ""}.`,
        ),
      } satisfies ResultFile;
    });
  }

  const summaryItems = [
    {
      label: t("Teks", "Text"),
      value: trimmed.length > 0 ? `${formatCount(text.length)} ${t("karakter", "characters")}` : t("Belum ada", "None"),
    },
    {
      label: t("Kata", "Words"),
      value: readingTime > 0 ? formatCount(readingTime) : "-",
    },
    {
      label: t("Ukuran kertas", "Paper size"),
      value: paper === "f4" ? "F4" : paper === "letter" ? "Letter" : "A4",
    },
    {
      label: t("Font", "Font"),
      value: `${fontFamily === "mono" ? "Mono" : fontFamily === "serif" ? "Serif" : "Sans"} ${fontSize} pt`,
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept=".txt,.md,.csv,.log,text/plain,text/markdown,text/csv"
                onFiles={handleTextFile}
                disabled={processing}
                compact={trimmed.length > 0}
                title={t("Tarik file TXT ke sini", "Drop a TXT file here")}
                hint={t(
                  "Opsional. Kamu juga bisa menulis atau menempel teks langsung di bawah.",
                  "Optional. You can also write or paste text right below.",
                )}
                buttonLabel={t("Pilih TXT", "Select TXT")}
              />

              {fileError ? (
                <div className="mt-3">
                  <Alert tone="warning" title={t("File tidak valid", "Invalid file")}>
                    {fileError}
                  </Alert>
                </div>
              ) : null}

              <div className="mt-4">
                <Field
                  id="text-to-pdf-title"
                  label={t("Nama file (opsional)", "File name (optional)")}
                  hint={t(
                    "Dipakai sebagai nama file PDF. Tanpa ini Utilo memakai 'catatan'.",
                    "Used as the PDF file name. Without it, Utilo uses 'note'.",
                  )}
                >
                  <input
                    id="text-to-pdf-title"
                    type="text"
                    value={title}
                    maxLength={80}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      invalidate();
                    }}
                    disabled={processing}
                    placeholder={t("catatan rapat", "meeting notes")}
                    className={controlClass}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="text-to-pdf-body"
                  className="mb-2 block text-sm font-medium text-paper-900"
                >
                  {t("Isi teks", "Text content")}
                </label>
                <textarea
                  id="text-to-pdf-body"
                  value={text}
                  rows={14}
                  onChange={(event) => {
                    setText(event.target.value);
                    invalidate();
                  }}
                  disabled={processing}
                  placeholder={t(
                    "Tempel atau tulis teks di sini...",
                    "Paste or write your text here...",
                  )}
                  className={`${controlClass} min-h-[280px] resize-y py-2 leading-relaxed`}
                />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="num text-[11px] text-paper-600">
                    {formatCount(text.length)} / {formatCount(MAX_CHARACTERS)}
                  </p>
                  {text.length > 0 ? (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setText("");
                        invalidate();
                      }}
                      disabled={processing}
                    >
                      {t("Kosongkan teks", "Clear text")}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>

            {tooLong ? (
              <Alert tone="warning" title={t("Teks terlalu panjang", "Text too long")}>
                {t(
                  `Batas teks ${formatCount(MAX_CHARACTERS)} karakter. Pecah menjadi beberapa bagian lalu proses terpisah.`,
                  `The text limit is ${formatCount(MAX_CHARACTERS)} characters. Split it into parts and process them separately.`,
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
                    "Teks tidak pernah dikirim ke server. Karakter di luar abjad Latin, seperti emoji dan aksara non-Latin, disederhanakan agar cocok dengan font standar PDF.",
                    "Your text is never sent to a server. Characters outside the Latin alphabet, such as emoji and non-Latin scripts, are simplified to fit the standard PDF fonts.",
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
              <Fieldset legend={t("Ukuran kertas", "Paper size")}>
                <RadioChips
                  name="text-to-pdf-paper"
                  label={t("Ukuran kertas", "Paper size")}
                  value={paper}
                  options={PAPER_OPTIONS}
                  onChange={(value) => {
                    setPaperValue(value);
                    invalidate();
                  }}
                  disabled={processing}
                />
              </Fieldset>

              <div className="mt-4">
                <Fieldset legend={t("Jenis huruf", "Font family")}>
                  <RadioChips
                    name="text-to-pdf-font"
                    label={t("Jenis huruf", "Font family")}
                    value={fontFamily}
                    options={FONT_OPTIONS}
                    onChange={(value) => {
                      setFontValue(value);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <div className="mt-4">
                <Fieldset legend={t("Ukuran huruf", "Font size")}>
                  <RadioChips
                    name="text-to-pdf-size"
                    label={t("Ukuran huruf", "Font size")}
                    value={String(fontSize)}
                    options={FONT_SIZE_OPTIONS}
                    onChange={(value) => {
                      setSizeValue(value);
                      invalidate();
                    }}
                    disabled={processing}
                  />
                </Fieldset>
              </div>

              <p className="num mt-4 text-[11px] leading-relaxed text-paper-600">
                {t(
                  `Margin ${Math.round(56 / 72 * 25.4)} mm, spasi baris 1,45 pada ${PAPER_SIZES[paper].label}.`,
                  `Margin ${Math.round(56 / 72 * 25.4)} mm, line spacing 1.45 on ${PAPER_SIZES[paper].label}.`,
                )}
              </p>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menyusun PDF", "Building PDF")}
                  detail={job.progress.label}
                  onCancel={job.cancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Buat PDF", "Create PDF")}
                </Button>
              )}

              {trimmed.length === 0 ? (
                <WorkbenchNote>
                  {t(
                    "Tulis atau tempel teks untuk mulai.",
                    "Write or paste text to start.",
                  )}
                </WorkbenchNote>
              ) : (
                <WorkbenchNote>
                  {t(
                    "Teks dibungkus otomatis mengikuti lebar halaman.",
                    "Text wraps automatically to the page width.",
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
                      "Teks tetap ada di kotak isian dan bisa diproses ulang.",
                      "Your text is still in the box and can be processed again.",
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

      {trimmed.length > 0 && !processing && !job.result ? (
        <StickyActionBar
          countLabel={t(
            `${formatCount(text.length)} karakter / ${PAPER_SIZES[paper].label}`,
            `${formatCount(text.length)} characters / ${PAPER_SIZES[paper].label}`,
          )}
          buttonLabel={t("Buat PDF", "Create PDF")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
