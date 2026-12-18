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
import { textToDocx } from "../../lib/doc/textToDocx";
import { formatCount } from "../../lib/format/bytes";
import { baseName, sanitizeFileName, withExtension } from "../../lib/format/names";
import { PAPER_SIZES } from "../../lib/image/toPdf";
import type { ResultFile } from "../../lib/types";

const MAX_CHARACTERS = 500_000;

const PAPER_OPTIONS = [
  { value: "a4", label: "A4" },
  { value: "f4", label: "F4" },
  { value: "letter", label: "Letter" },
];

const FONT_OPTIONS = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
];

const FONT_SIZE_OPTIONS = [
  { value: "10", label: "10" },
  { value: "11", label: "11" },
  { value: "12", label: "12" },
  { value: "14", label: "14" },
];

export function TextToWordPage() {
  const { locale, t } = useLocale();
  const tool = getTool("text-to-word", locale);
  const job = useJob<ResultFile>();

  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [loadedStem, setLoadedStem] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [paperValue, setPaperValue] = useState("a4");
  const [fontValue, setFontValue] = useState("sans");
  const [sizeValue, setSizeValue] = useState("12");
  const [headingDetection, setHeadingDetection] = useState(true);

  const paper = (
    paperValue === "f4" || paperValue === "letter" ? paperValue : "a4"
  ) as "a4" | "f4" | "letter";
  const fontFamily = (fontValue === "serif" ? "serif" : "sans") as
    | "sans"
    | "serif";
  const fontSize = Number(sizeValue) || 12;

  const processing = job.isProcessing;
  const trimmed = text.trim();
  const tooLong = text.length > MAX_CHARACTERS;
  const disabled = processing || trimmed.length === 0 || tooLong;

  const stats = useMemo(() => {
    const lines = trimmed.length > 0 ? trimmed.split(/\r?\n/) : [];
    let headings = 0;
    let bullets = 0;
    let paragraphs = 0;
    for (const line of lines) {
      const value = line.trim();
      if (!value) continue;
      if (headingDetection && /^#{1,3}\s+/.test(value)) {
        headings += 1;
      } else if (headingDetection && /^[-*•]\s+/.test(value)) {
        bullets += 1;
      } else {
        paragraphs += 1;
      }
    }
    return { headings, bullets, paragraphs };
  }, [headingDetection, trimmed]);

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
      file.type.startsWith("text/") || /\.(txt|md|markdown|log|csv)$/i.test(file.name);
    if (!isText) {
      setFileError(
        t(
          `"${file.name}" bukan file teks yang didukung. Gunakan .txt, .md, .log, atau .csv.`,
          `"${file.name}" is not a supported text file. Use .txt, .md, .log, or .csv.`,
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
        const stem = baseName(file.name);
        setLoadedStem(stem);
        if (!title) setTitle(stem);
        job.reset();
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
      const result = await textToDocx(
        text,
        {
          fontFamily,
          fontSize,
          paper,
          headingDetection,
          title: title.trim() || undefined,
          signal,
        },
        report,
      );

      const stem = title.trim() || loadedStem || t("catatan", "note");
      const parts = [
        t(
          `${formatCount(result.paragraphs)} paragraf`,
          `${formatCount(result.paragraphs)} paragraphs`,
        ),
        t(
          `${formatCount(result.characters)} karakter`,
          `${formatCount(result.characters)} characters`,
        ),
      ];
      if (result.headings > 0) {
        parts.unshift(
          t(
            `${formatCount(result.headings)} judul`,
            `${formatCount(result.headings)} headings`,
          ),
        );
      }
      if (result.removedCharacters > 0) {
        parts.push(
          t(
            `${formatCount(result.removedCharacters)} karakter kontrol dihapus`,
            `${formatCount(result.removedCharacters)} control characters removed`,
          ),
        );
      }

      return {
        name: withExtension(sanitizeFileName(stem, t("catatan", "note")), "docx"),
        blob: result.blob,
        afterBytes: result.blob.size,
        note: `${parts.join(", ")}.`,
      } satisfies ResultFile;
    });
  }

  function handleCancel() {
    job.cancel();
  }

  const summaryItems = [
    {
      label: t("Teks", "Text"),
      value:
        trimmed.length > 0
          ? `${formatCount(text.length)} ${t("karakter", "characters")}`
          : t("Belum ada", "None"),
    },
    {
      label: t("Judul", "Heading"),
      value: stats.headings > 0 ? formatCount(stats.headings) : "-",
    },
    {
      label: t("Daftar", "Bullets"),
      value: stats.bullets > 0 ? formatCount(stats.bullets) : "-",
    },
    {
      label: t("Ukuran kertas", "Paper size"),
      value: paper === "f4" ? "F4" : paper === "letter" ? "Letter" : "A4",
    },
    {
      label: t("Huruf", "Font"),
      value: `${fontFamily === "serif" ? "Serif" : "Sans"} ${fontSize} pt`,
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <Dropzone
                accept=".txt,.md,.markdown,.log,.csv,text/plain,text/markdown,text/csv"
                onFiles={handleTextFile}
                disabled={processing}
                compact={trimmed.length > 0}
                title={t("Tarik file TXT ke sini", "Drop a TXT file here")}
                hint={t(
                  "Opsional. Kamu juga bisa menulis atau menempel teks langsung di bawah.",
                  "Optional. You can also write or paste text right below.",
                )}
                buttonLabel={t("Muat file teks", "Load text file")}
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
                  id="text-to-word-title"
                  label={t("Judul dokumen (opsional)", "Document title (optional)")}
                  hint={t(
                    "Dipakai sebagai nama file dan judul di bagian atas dokumen.",
                    "Used as the file name and the title at the top of the document.",
                  )}
                >
                  <input
                    id="text-to-word-title"
                    type="text"
                    value={title}
                    maxLength={120}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      invalidate();
                    }}
                    disabled={processing}
                    placeholder={t("Catatan rapat", "Meeting notes")}
                    className={controlClass}
                  />
                </Field>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="text-to-word-body"
                  className="mb-2 block text-sm font-medium text-paper-900"
                >
                  {t("Isi teks", "Text content")}
                </label>
                <textarea
                  id="text-to-word-body"
                  value={text}
                  rows={14}
                  onChange={(event) => {
                    setText(event.target.value);
                    invalidate();
                  }}
                  disabled={processing}
                  placeholder={t(
                    "Tempel atau tulis teks di sini...\n\n# Judul bagian\n## Subbagian\n- Poin daftar\n\nParagraf biasa.",
                    "Paste or write your text here...\n\n# Section heading\n## Subheading\n- List item\n\nA regular paragraph.",
                  )}
                  className={`${controlClass} min-h-[280px] resize-y py-2 leading-relaxed`}
                  aria-describedby="text-to-word-hint"
                />
                <div
                  id="text-to-word-hint"
                  className="mt-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <p className="num text-[11px] text-paper-600">
                    {formatCount(text.length)} / {formatCount(MAX_CHARACTERS)}
                  </p>
                  {text.length > 0 ? (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setText("");
                        setLoadedStem("");
                        invalidate();
                      }}
                      disabled={processing}
                    >
                      {t("Kosongkan teks", "Clear text")}
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="mt-4 rounded-card border border-paper-200 bg-paper-100 px-3 py-2.5 text-xs leading-relaxed text-paper-700">
                {headingDetection
                  ? t(
                      "Tanda # di awal baris menjadi judul, ## subjudul, ### sub-subjudul. Tanda - di awal baris menjadi poin daftar.",
                      "A leading # marks a heading, ## a subheading, ### a sub-subheading. A leading - marks a bullet item.",
                    )
                  : t(
                      "Deteksi judul nonaktif: semua baris ditulis sebagai paragraf biasa.",
                      "Heading detection is off: every line becomes a regular paragraph.",
                    )}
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
                    "Teks dan file TXT diproses di perangkatmu. Dokumen .docx disusun memakai gaya Word standar sehingga bisa dibuka di Word, Google Docs, dan LibreOffice.",
                    "Your text and TXT file are processed on your device. The .docx is built with standard Word styles so it opens in Word, Google Docs, and LibreOffice.",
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
                  name="text-to-word-paper"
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
                    name="text-to-word-font"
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
                    name="text-to-word-size"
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

              <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
                <input
                  type="checkbox"
                  checked={headingDetection}
                  onChange={(event) => {
                    setHeadingDetection(event.target.checked);
                    invalidate();
                  }}
                  disabled={processing}
                  className="h-5 w-5 accent-accent-solid"
                />
                <span>{t("Deteksi judul dan daftar", "Detect headings and lists")}</span>
              </label>

              <p className="num mt-2 text-[11px] leading-relaxed text-paper-600">
                {t(
                  `Halaman ${PAPER_SIZES[paper].label}. Baris panjang mengalir otomatis ke halaman berikutnya di Word.`,
                  `Page size ${PAPER_SIZES[paper].label}. Long text flows to the next page automatically in Word.`,
                )}
              </p>
            </AsideBlock>

            <AsideBlock>
              {processing ? (
                <JobProgress
                  value={job.progress.value}
                  label={t("Menyusun DOCX", "Building DOCX")}
                  detail={job.progress.label}
                  onCancel={handleCancel}
                />
              ) : (
                <Button fullWidth size="lg" onClick={handleProcess} disabled={disabled}>
                  {t("Teks ke Word", "Text to Word")}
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
                    `${formatCount(stats.headings)} judul, ${formatCount(stats.bullets)} poin daftar, ${formatCount(stats.paragraphs)} paragraf terdeteksi.`,
                    `${formatCount(stats.headings)} headings, ${formatCount(stats.bullets)} bullets, ${formatCount(stats.paragraphs)} paragraphs detected.`,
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
            `${formatCount(stats.paragraphs + stats.headings + stats.bullets)} blok teks / ${PAPER_SIZES[paper].label}`,
            `${formatCount(stats.paragraphs + stats.headings + stats.bullets)} text blocks / ${PAPER_SIZES[paper].label}`,
          )}
          buttonLabel={t("Teks ke Word", "Text to Word")}
          onClick={handleProcess}
          disabled={disabled}
        />
      ) : null}
    </ToolPage>
  );
}
