import { Braces, Check, Copy, Download, ShieldCheck, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { Alert } from "../../components/ui/Alert";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { controlClass, Field, Fieldset, RadioChips } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import { downloadBlob } from "../../lib/fs/download";
import {
  formatJson,
  MAX_JSON_CHARS,
  type JsonIndent,
} from "../../lib/utility/json";

const SAMPLE_JSON = `{
  "nama": "Utilo",
  "fitur": ["kompres", "json", "hash"],
  "privat": true
}`;

export function JsonFormatterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("json-formatter", locale);

  const [input, setInput] = useState("");
  const [indent, setIndent] = useStoredState<JsonIndent>(
    "utilo:json:indent",
    "2",
  );
  const [sortKeys, setSortKeys] = useStoredState<boolean>(
    "utilo:json:sort-keys",
    false,
  );
  const [copied, setCopied] = useState(false);

  const indentOptions = [
    { value: "2", label: t("2 spasi", "2 spaces") },
    { value: "4", label: t("4 spasi", "4 spaces") },
    { value: "tab", label: "Tab" },
    { value: "minify", label: "Minify" },
  ];

  const evaluation = useMemo(() => {
    if (input.trim().length === 0) {
      return { result: null, error: null };
    }
    try {
      const result = formatJson(input, { indent, sortKeys });
      return { result, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : t("JSON tidak valid.", "Invalid JSON."),
      };
    }
  }, [input, indent, sortKeys, t]);

  async function handleCopy() {
    if (!evaluation.result) return;
    try {
      await navigator.clipboard.writeText(evaluation.result.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  function handleDownload() {
    if (!evaluation.result) return;
    const blob = new Blob([evaluation.result.output], {
      type: "application/json;charset=utf-8",
    });
    downloadBlob(blob, "formatted-utilo.json");
  }

  const summaryItems = [
    {
      label: t("Status", "Status"),
      value:
        input.trim().length === 0
          ? t("Menunggu input", "Waiting")
          : evaluation.result
            ? t("Valid", "Valid")
            : t("Tidak valid", "Invalid"),
    },
    {
      label: t("Total key", "Total keys"),
      value: evaluation.result ? formatCount(evaluation.result.keyCount) : "-",
    },
    {
      label: t("Kedalaman", "Max depth"),
      value: evaluation.result ? formatCount(evaluation.result.maxDepth) : "-",
    },
    {
      label: t("Ukuran output", "Output size"),
      value: evaluation.result ? formatBytes(evaluation.result.byteLength) : "-",
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Braces className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-paper-900">
                    {t("Input JSON", "JSON Input")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setInput(SAMPLE_JSON)}
                  >
                    {t("Contoh", "Sample")}
                  </Button>
                  {input.length > 0 ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setInput("")}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("Bersihkan", "Clear")}
                    </Button>
                  ) : null}
                </div>
              </div>

              <Field
                id="json-input"
                label={t("Tempel teks JSON", "Paste JSON text")}
                hint={t(
                  `Maksimal ${formatCount(MAX_JSON_CHARS)} karakter, kedalaman hingga 128 tingkat.`,
                  `Up to ${formatCount(MAX_JSON_CHARS)} characters, max nesting depth 128 levels.`,
                )}
              >
                <textarea
                  id="json-input"
                  rows={10}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder='{"hello": "world"}'
                  spellCheck={false}
                  className={`${controlClass} py-2.5 font-mono text-xs leading-relaxed`}
                />
              </Field>

              {evaluation.error ? (
                <div className="mt-4">
                  <Alert tone="danger" title={t("Sintaks JSON bermasalah", "JSON syntax error")}>
                    {evaluation.error}
                  </Alert>
                </div>
              ) : null}

              {evaluation.result ? (
                <div className="mt-5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-paper-900">
                        {t("Hasil format", "Formatted output")}
                      </span>
                      <Badge tone="success">{t("Valid", "Valid")}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-success-500" aria-hidden="true" />
                            {t("Tersalin", "Copied")}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("Salin", "Copy")}
                          </>
                        )}
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleDownload}>
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        .json
                      </Button>
                    </div>
                  </div>

                  <pre className="max-h-96 overflow-auto rounded-control border border-paper-200 bg-paper-50 p-3 font-mono text-xs leading-relaxed text-paper-900">
                    {evaluation.result.output}
                  </pre>
                </div>
              ) : null}
            </div>

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "JSON diparsing dengan batas ukuran dan batas kedalaman untuk mencegah crash atau prototype pollution. Data tidak meninggalkan perangkat.",
                    "JSON is parsed with size and depth limits to prevent crashes or prototype pollution. Data never leaves your device.",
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
              <Fieldset legend={t("Indentasi", "Indentation")}>
                <RadioChips
                  name="json-indent"
                  label={t("Indentasi JSON", "JSON indentation")}
                  value={indent}
                  options={indentOptions}
                  onChange={(v) => setIndent(v as JsonIndent)}
                />
              </Fieldset>
            </AsideBlock>

            <AsideBlock>
              <label
                htmlFor="json-sort-keys"
                className="flex cursor-pointer items-center gap-2.5 text-sm text-paper-800"
              >
                <input
                  id="json-sort-keys"
                  type="checkbox"
                  checked={sortKeys}
                  onChange={(e) => setSortKeys(e.target.checked)}
                  className="h-4 w-4 rounded border-paper-400 accent-accent-600"
                />
                <span>{t("Urutkan key A-Z", "Sort keys A-Z")}</span>
              </label>
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Gunakan Minify sebelum mengirim JSON lewat API, atau 2 spasi agar mudah dibaca.",
                "Use Minify to shrink payloads, or 2 spaces for readable inspection.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
