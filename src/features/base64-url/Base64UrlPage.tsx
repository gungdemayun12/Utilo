import { Binary, Check, Copy, Info, Trash2 } from "lucide-react";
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
import { formatCount } from "../../lib/format/bytes";
import {
  decodeBase64Utf8,
  decodeUrlSafe,
  encodeBase64Utf8,
  encodeUrlSafe,
  inspectJwt,
  MAX_ENCODING_CHARS,
} from "../../lib/utility/encoding";

type EncodeMode =
  | "b64-encode"
  | "b64-decode"
  | "url-encode"
  | "url-decode"
  | "jwt";

export function Base64UrlPage() {
  const { locale, t } = useLocale();
  const tool = getTool("base64-url", locale);

  const [mode, setMode] = useStoredState<EncodeMode>(
    "utilo:encode:mode",
    "b64-encode",
  );
  const [input, setInput] = useState("");
  const [copied, setCopied] = useState(false);

  const modeOptions: { value: EncodeMode; label: string }[] = [
    { value: "b64-encode", label: "Base64 Encode" },
    { value: "b64-decode", label: "Base64 Decode" },
    { value: "url-encode", label: "URL Encode" },
    { value: "url-decode", label: "URL Decode" },
    { value: "jwt", label: "JWT Inspector" },
  ];

  const evaluation = useMemo(() => {
    if (input.length === 0) {
      return { output: "", jwt: null, error: null };
    }
    try {
      if (mode === "b64-encode") {
        return { output: encodeBase64Utf8(input), jwt: null, error: null };
      }
      if (mode === "b64-decode") {
        return { output: decodeBase64Utf8(input), jwt: null, error: null };
      }
      if (mode === "url-encode") {
        return { output: encodeUrlSafe(input), jwt: null, error: null };
      }
      if (mode === "url-decode") {
        return { output: decodeUrlSafe(input), jwt: null, error: null };
      }
      const jwt = inspectJwt(input);
      return {
        output: JSON.stringify(
          { header: jwt.header, payload: jwt.payload },
          null,
          2,
        ),
        jwt,
        error: null,
      };
    } catch (err) {
      return {
        output: "",
        jwt: null,
        error: err instanceof Error ? err.message : t("Input tidak valid.", "Invalid input."),
      };
    }
  }, [input, mode, t]);

  async function handleCopy() {
    if (!evaluation.output) return;
    try {
      await navigator.clipboard.writeText(evaluation.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  const summaryItems = [
    {
      label: "Mode",
      value: modeOptions.find((m) => m.value === mode)?.label ?? mode,
    },
    {
      label: t("Panjang input", "Input length"),
      value: formatCount(input.length),
    },
    {
      label: t("Panjang hasil", "Output length"),
      value: evaluation.output ? formatCount(evaluation.output.length) : "-",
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
                  <Binary className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-paper-900">
                    {t("Teks atau Token", "Text or Token")}
                  </span>
                </div>
                {input.length > 0 ? (
                  <Button variant="ghost" size="sm" onClick={() => setInput("")}>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("Bersihkan", "Clear")}
                  </Button>
                ) : null}
              </div>

              <Field
                id="encode-input"
                label={t("Input", "Input")}
                hint={t(
                  `Maksimal ${formatCount(MAX_ENCODING_CHARS)} karakter. Base64 mendukung UTF-8 penuh.`,
                  `Up to ${formatCount(MAX_ENCODING_CHARS)} characters. Base64 is full UTF-8 safe.`,
                )}
              >
                <textarea
                  id="encode-input"
                  rows={6}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    mode === "jwt"
                      ? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                      : t("Ketik atau tempel teks di sini...", "Type or paste text here...")
                  }
                  spellCheck={false}
                  className={`${controlClass} py-2.5 font-mono text-xs leading-relaxed`}
                />
              </Field>

              {evaluation.error ? (
                <div className="mt-4">
                  <Alert tone="danger" title={t("Input tidak valid", "Invalid input")}>
                    {evaluation.error}
                  </Alert>
                </div>
              ) : null}

              {evaluation.jwt ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Badge tone="warning">
                    {t("Tanda tangan belum diverifikasi", "Signature not verified")}
                  </Badge>
                  {evaluation.jwt.expired === true ? (
                    <Badge tone="danger">{t("Kedaluwarsa", "Expired")}</Badge>
                  ) : evaluation.jwt.expired === false ? (
                    <Badge tone="success">{t("Belum kedaluwarsa", "Not expired")}</Badge>
                  ) : null}
                </div>
              ) : null}

              {evaluation.output ? (
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-paper-900">
                      {t("Hasil", "Output")}
                    </span>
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
                  </div>
                  <pre className="max-h-80 overflow-auto rounded-control border border-paper-200 bg-paper-50 p-3 font-mono text-xs leading-relaxed text-paper-900 whitespace-pre-wrap break-all">
                    {evaluation.output}
                  </pre>
                </div>
              ) : null}
            </div>

            <div className="rounded-card border border-paper-300 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Info
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-700"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Encode, decode, dan inspeksi JWT menampilkan header serta payload. Verifikasi tanda tangan tetap harus dilakukan di server sebelum isi JWT dipercaya.",
                    "Encoding, decoding, and JWT inspection show the header and payload. Signature verification must still be done on your server before trusting the JWT claims.",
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
              <Fieldset legend={t("Pilih operasi", "Operation")}>
                <RadioChips
                  name="encode-mode"
                  label={t("Pilih operasi", "Operation")}
                  value={mode}
                  options={modeOptions}
                  onChange={(v) => setMode(v as EncodeMode)}
                />
              </Fieldset>
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Base64 bukan enkripsi. Jangan gunakan Base64 untuk menyembunyikan data rahasia.",
                "Base64 is encoding, not encryption. Never rely on it to hide secrets.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
