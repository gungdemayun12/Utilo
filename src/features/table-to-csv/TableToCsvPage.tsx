import { ClipboardCheck, Copy, Download, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { StickyActionBar } from "../../components/tools/StickyActionBar";
import { ToolPage } from "../../components/tools/ToolPage";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { Button } from "../../components/ui/Button";
import { Fieldset, RadioChips, controlClass } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { downloadBlob } from "../../lib/fs/download";
import { sanitizeFileName } from "../../lib/format/names";

type DelimiterOption = "auto" | "tab" | "comma" | "semicolon";

function detectDelimiter(text: string): "\t" | "," | ";" {
  const sample = text.slice(0, 2000);
  const tabs = (sample.match(/\t/g) ?? []).length;
  const commas = (sample.match(/,/g) ?? []).length;
  const semis = (sample.match(/;/g) ?? []).length;
  if (tabs >= commas && tabs >= semis) return "\t";
  if (semis > commas) return ";";
  return ",";
}

function parseTable(text: string, delim: "\t" | "," | ";"): string[][] {
  if (!text.trim()) return [];
  return text
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => {
      // Simple CSV-aware split
      const cells: string[] = [];
      let current = "";
      let inQuote = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuote && line[i + 1] === '"') { current += '"'; i++; }
          else { inQuote = !inQuote; }
        } else if (ch === delim && !inQuote) {
          cells.push(current);
          current = "";
        } else {
          current += ch;
        }
      }
      cells.push(current);
      return cells;
    });
}

function toCsvLine(cells: string[], quoteAll: boolean): string {
  return cells
    .map((cell) => {
      const needsQuote = quoteAll || cell.includes(",") || cell.includes('"') || cell.includes("\n") || cell.includes(";");
      if (needsQuote) return `"${cell.replace(/"/g, '""')}"`;
      return cell;
    })
    .join(",");
}

function buildCsv(rows: string[][], quoteAll: boolean): string {
  return rows.map((row) => toCsvLine(row, quoteAll)).join("\n");
}

const DELIMITER_OPTIONS = [
  { value: "auto", label: "Auto" },
  { value: "tab", label: "Tab" },
  { value: "comma", label: "Koma" },
  { value: "semicolon", label: "Titik koma" },
];

export function TableToCsvPage() {
  const { locale, t } = useLocale();
  const tool = getTool("table-to-csv", locale);

  const [input, setInput] = useState("");
  const [delimOpt, setDelimOpt] = useState<DelimiterOption>("auto");
  const [quoteAll, setQuoteAll] = useState(false);
  const [copied, setCopied] = useState(false);
  const [filename, setFilename] = useState("data");

  const delim: "\t" | "," | ";" = useMemo(() => {
    if (delimOpt === "tab") return "\t";
    if (delimOpt === "comma") return ",";
    if (delimOpt === "semicolon") return ";";
    return detectDelimiter(input);
  }, [delimOpt, input]);

  const rows = useMemo(() => parseTable(input, delim), [input, delim]);
  const csvText = useMemo(() => buildCsv(rows, quoteAll), [rows, quoteAll]);

  const maxCols = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const hasData = rows.length > 0;

  function handleDownload() {
    if (!hasData) return;
    const blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8" });
    downloadBlob(blob, sanitizeFileName(`${filename || "data"}.csv`));
  }

  async function handleCopy() {
    if (!hasData) return;
    try {
      await navigator.clipboard.writeText(csvText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  }

  const delimLabel =
    delim === "\t" ? "Tab" : delim === ";" ? "Titik koma" : "Koma";
  const delimLabelEn =
    delim === "\t" ? "Tab" : delim === ";" ? "Semicolon" : "Comma";

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <section className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-medium text-paper-900">{t("Tempel data tabel", "Paste table data")}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-paper-600">
                    {t("Salin dari Excel, Google Sheets, atau tabel HTML lalu tempel di sini.", "Copy from Excel, Google Sheets, or an HTML table and paste here.")}
                  </p>
                </div>
                {hasData && (
                  <span className="num rounded-[4px] border border-paper-200 bg-paper-50 px-2 py-1 text-[11px] text-paper-600">
                    {t(`${rows.length} baris · ${maxCols} kolom`, `${rows.length} rows · ${maxCols} cols`)}
                  </span>
                )}
              </div>
              <div className="mt-4">
                <label htmlFor="table-input" className="sr-only">{t("Data tabel", "Table data")}</label>
                <textarea
                  id="table-input"
                  value={input}
                  onChange={(e) => { setInput(e.target.value); setCopied(false); }}
                  rows={10}
                  placeholder={t(
                    "Nama\tUmur\tKota\nBudi\t25\tJakarta\nSari\t30\tBandung",
                    "Name\tAge\tCity\nBudi\t25\tJakarta\nSari\t30\tBandung",
                  )}
                  className={`${controlClass} resize-y py-2 font-mono text-xs leading-relaxed`}
                  spellCheck={false}
                />
              </div>
              {input && (
                <button
                  type="button"
                  onClick={() => { setInput(""); setCopied(false); }}
                  className="mt-2 text-xs text-paper-500 hover:text-paper-800"
                >
                  {t("Kosongkan", "Clear")}
                </button>
              )}
            </section>

            {hasData ? (
              <section
                data-workbench-preview
                className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-[15px] font-medium text-paper-900">{t("Pratinjau", "Preview")}</h2>
                  <span className="num text-[11px] text-paper-500">
                    {t(`${rows.length * maxCols} sel`, `${rows.length * maxCols} cells`)}
                  </span>
                </div>
                <div className="mt-4 overflow-x-auto rounded-card border border-paper-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-paper-100">
                        {rows[0]?.map((cell, ci) => (
                          <th
                            key={ci}
                            className="border-b border-paper-200 px-3 py-2 text-left text-xs font-medium text-paper-700"
                          >
                            {cell || <span className="text-paper-500 italic">{t("(kosong)", "(empty)")}</span>}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(1, 11).map((row, ri) => (
                        <tr key={ri} className="border-b border-paper-100 last:border-0 hover:bg-paper-50">
                          {Array.from({ length: maxCols }).map((_, ci) => (
                            <td key={ci} className="px-3 py-1.5 text-xs text-paper-700">
                              {row[ci] ?? ""}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {rows.length > 11 && (
                        <tr>
                          <td colSpan={maxCols} className="px-3 py-2 text-center text-[11px] text-paper-500">
                            {t(`... dan ${rows.length - 11} baris lagi`, `... and ${rows.length - 11} more rows`)}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    onClick={handleDownload}
                    icon={<Download className="h-4 w-4" aria-hidden="true" />}
                  >
                    {t("Unduh CSV", "Download CSV")}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => void handleCopy()}
                    icon={copied ? <ClipboardCheck className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  >
                    {copied ? t("Tersalin", "Copied") : t("Salin CSV", "Copy CSV")}
                  </Button>
                </div>
              </section>
            ) : (
              <div className="rounded-card border border-paper-200 bg-paper-50 p-5 text-center">
                <Table2 className="mx-auto h-8 w-8 text-paper-500" aria-hidden="true" />
                <p className="mt-3 text-sm text-paper-600">
                  {t("Tempel data tabel dari Excel atau Google Sheets untuk memulai.", "Paste table data from Excel or Google Sheets to get started.")}
                </p>
              </div>
            )}
          </>
        }
        aside={
          <>
            <SummaryList
              label={t("Ringkasan", "Summary")}
              items={[
                {
                  label: t("Baris", "Rows"),
                  value: hasData ? String(rows.length) : "-",
                },
                {
                  label: t("Kolom", "Cols"),
                  value: hasData ? String(maxCols) : "-",
                },
                {
                  label: t("Pemisah", "Delimiter"),
                  value: hasData ? t(delimLabel, delimLabelEn) : "-",
                },
              ]}
            />

            <AsideBlock>
              <h2 className="text-sm font-medium text-paper-900">{t("Pengaturan", "Options")}</h2>
              <div className="mt-4 space-y-4">
                <Fieldset legend={t("Pemisah input", "Input delimiter")}>
                  <RadioChips
                    name="delim-opt"
                    label={t("Pemisah input", "Input delimiter")}
                    value={delimOpt}
                    options={DELIMITER_OPTIONS}
                    onChange={(v) => setDelimOpt(v as DelimiterOption)}
                  />
                </Fieldset>

                <Fieldset legend={t("Nama file", "File name")}>
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    placeholder="data"
                    className={controlClass}
                    aria-label={t("Nama file CSV", "CSV filename")}
                  />
                </Fieldset>

                <Fieldset legend={t("Kutip semua sel", "Quote all cells")}>
                  <label className={[
                    "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control border px-3 text-sm transition-colors duration-150",
                    quoteAll ? "border-accent-500 bg-accent-50 font-medium text-accent-700" : "border-paper-500 bg-surface text-paper-800 hover:bg-paper-100",
                  ].join(" ")}>
                    <input
                      type="checkbox"
                      checked={quoteAll}
                      onChange={(e) => setQuoteAll(e.target.checked)}
                      className="h-4 w-4 shrink-0"
                    />
                    <span className="text-[13px]">{t("Aktifkan", "Enable")}</span>
                  </label>
                </Fieldset>
              </div>

              {hasData && delimOpt === "auto" ? (
                <WorkbenchNote>
                  {t(
                    `Pemisah terdeteksi: ${delimLabel}`,
                    `Detected delimiter: ${delimLabelEn}`,
                  )}
                </WorkbenchNote>
              ) : null}
            </AsideBlock>
          </>
        }
      />
      {hasData ? (
        <StickyActionBar
          countLabel={t(
            `${rows.length} baris · ${maxCols} kolom`,
            `${rows.length} rows · ${maxCols} cols`,
          )}
          buttonLabel={t("Unduh CSV", "Download CSV")}
          onClick={handleDownload}
        />
      ) : null}
    </ToolPage>
  );
}
