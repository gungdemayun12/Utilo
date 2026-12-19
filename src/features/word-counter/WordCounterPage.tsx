import { WholeWord } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  ToolWorkbench,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Button } from "../../components/ui/Button";
import { controlClass } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { countText, MAX_TEXT_CHARS } from "../../lib/utility/text";
import { formatCount } from "../../lib/format/bytes";

export function WordCounterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("word-counter", locale);

  const [text, setText] = useState("");

  const stats = useMemo(() => countText(text), [text]);
  const tooLong = text.length > MAX_TEXT_CHARS;
  const remaining = MAX_TEXT_CHARS - text.length;

  function handleClear() {
    setText("");
  }

  const statRows = [
    { label: t("Kata", "Words"), value: formatCount(stats.words) },
    { label: t("Karakter (dengan spasi)", "Char. with spaces"), value: formatCount(stats.characters) },
    { label: t("Karakter (tanpa spasi)", "Char. no spaces"), value: formatCount(stats.charactersNoSpaces) },
    { label: t("Kalimat", "Sentences"), value: formatCount(stats.sentences) },
    { label: t("Paragraf", "Paragraphs"), value: formatCount(stats.paragraphs) },
    { label: t("Baris", "Lines"), value: formatCount(stats.lines) },
    {
      label: t("Waktu baca", "Reading time"),
      value:
        stats.readingMinutes <= 1
          ? t("< 1 menit", "< 1 min")
          : t(`${stats.readingMinutes} menit`, `${stats.readingMinutes} min`),
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="word-counter-input"
                  className="text-sm font-medium text-paper-900"
                >
                  {t("Teks", "Text")}
                </label>
                <span
                  className={`num text-[11px] ${tooLong ? "text-danger-500 font-medium" : "text-paper-500"}`}
                  aria-live="polite"
                >
                  {formatCount(text.length)} / {formatCount(MAX_TEXT_CHARS)}
                </span>
              </div>

              <textarea
                id="word-counter-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={16}
                placeholder={t(
                  "Tempel atau ketik teks di sini...",
                  "Paste or type text here...",
                )}
                className={`${controlClass} mt-2 w-full resize-y text-sm`}
                aria-invalid={tooLong}
                aria-describedby={tooLong ? "word-counter-error" : undefined}
              />

              {tooLong ? (
                <div className="mt-3" id="word-counter-error">
                  <Alert
                    tone="warning"
                    title={t("Teks terlalu panjang", "Text too long")}
                  >
                    {t(
                      `Teks melebihi batas ${formatCount(MAX_TEXT_CHARS)} karakter. Kurangi ${formatCount(Math.abs(remaining))} karakter.`,
                      `Text exceeds the ${formatCount(MAX_TEXT_CHARS)} character limit. Remove ${formatCount(Math.abs(remaining))} characters.`,
                    )}
                  </Alert>
                </div>
              ) : null}

              {text.length > 0 ? (
                <div className="mt-3 flex justify-end">
                  <Button variant="ghost" onClick={handleClear}>
                    {t("Hapus teks", "Clear text")}
                  </Button>
                </div>
              ) : null}
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <WholeWord
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Jumlah karakter mencakup spasi, sedangkan kata dipisahkan oleh spasi dan baris baru.",
                    "The character count includes spaces, while words are separated by spaces and line breaks.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <AsideBlock divided={false}>
            <h2 className="text-sm font-medium text-paper-900">
              {t("Statistik", "Statistics")}
            </h2>
            <dl className="mt-3 divide-y divide-paper-200 rounded-card border border-paper-200">
              {statRows.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-4 px-4 py-2.5"
                >
                  <dt className="text-xs text-paper-600">{item.label}</dt>
                  <dd className="num text-sm font-semibold tabular-nums text-paper-900">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </AsideBlock>
        }
      />
    </ToolPage>
  );
}
