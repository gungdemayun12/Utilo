import { Check, Copy, Fingerprint, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Dropzone } from "../../components/files/Dropzone";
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
import {
  controlClass,
  Field,
  Fieldset,
  RadioChips,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import { formatBytes, formatCount } from "../../lib/format/bytes";
import {
  compareHashes,
  HASH_ALGORITHMS,
  hashFile,
  hashText,
  MAX_HASH_FILE_BYTES,
  MAX_HASH_TEXT_CHARS,
  type HashAlgorithm,
} from "../../lib/utility/hash";

type HashSourceMode = "text" | "file";

export function HashGeneratorPage() {
  const { locale, t } = useLocale();
  const tool = getTool("hash-generator", locale);

  const [sourceMode, setSourceMode] = useState<HashSourceMode>("text");
  const [algorithm, setAlgorithm] = useStoredState<HashAlgorithm>(
    "utilo:hash:algorithm",
    "SHA-256",
  );
  const [text, setText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [expectedHash, setExpectedHash] = useState("");
  const [digest, setDigest] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [computing, setComputing] = useState(false);
  const [copied, setCopied] = useState(false);

  const algorithmOptions = HASH_ALGORITHMS.map((alg) => ({
    value: alg,
    label: alg,
  }));

  const sourceOptions = [
    { value: "text", label: t("Teks", "Text") },
    { value: "file", label: t("File", "File") },
  ];

  useEffect(() => {
    let cancelled = false;

    async function compute() {
      if (sourceMode === "text") {
        if (text.length === 0) {
          setDigest("");
          setError(null);
          return;
        }
        setComputing(true);
        try {
          const hex = await hashText(text, algorithm);
          if (!cancelled) {
            setDigest(hex);
            setError(null);
          }
        } catch (err) {
          if (!cancelled) {
            setDigest("");
            setError(err instanceof Error ? err.message : t("Gagal menghitung hash.", "Failed to compute hash."));
          }
        } finally {
          if (!cancelled) setComputing(false);
        }
        return;
      }

      if (!selectedFile) {
        setDigest("");
        setError(null);
        return;
      }

      setComputing(true);
      try {
        const hex = await hashFile(selectedFile, algorithm);
        if (!cancelled) {
          setDigest(hex);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setDigest("");
          setError(err instanceof Error ? err.message : t("Gagal menghitung hash file.", "Failed to hash file."));
        }
      } finally {
        if (!cancelled) setComputing(false);
      }
    }

    void compute();
    return () => {
      cancelled = true;
    };
  }, [sourceMode, text, selectedFile, algorithm, t]);

  const comparison = useMemo(() => {
    if (!digest || !expectedHash.trim()) return null;
    return compareHashes(digest, expectedHash);
  }, [digest, expectedHash]);

  async function handleCopy() {
    if (!digest) return;
    try {
      await navigator.clipboard.writeText(digest);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked.
    }
  }

  const summaryItems = [
    { label: t("Algoritma", "Algorithm"), value: algorithm },
    {
      label: t("Sumber", "Source"),
      value:
        sourceMode === "text"
          ? t(`${formatCount(text.length)} karakter`, `${formatCount(text.length)} chars`)
          : selectedFile
            ? `${selectedFile.name} (${formatBytes(selectedFile.size)})`
            : t("Belum ada file", "No file"),
    },
    {
      label: t("Panjang hex", "Hex length"),
      value: digest ? `${digest.length} chars` : "-",
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Fingerprint className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  <span className="text-sm font-medium text-paper-900">
                    {t("Sumber Hash", "Hash Source")}
                  </span>
                </div>
                <RadioChips
                  name="hash-source"
                  label={t("Sumber hash", "Hash source")}
                  value={sourceMode}
                  options={sourceOptions}
                  onChange={(v) => setSourceMode(v as HashSourceMode)}
                />
              </div>

              {sourceMode === "text" ? (
                <Field
                  id="hash-text-input"
                  label={t("Teks untuk di-hash", "Text to hash")}
                  hint={t(
                    `Maksimal ${formatCount(MAX_HASH_TEXT_CHARS)} karakter.`,
                    `Up to ${formatCount(MAX_HASH_TEXT_CHARS)} characters.`,
                  )}
                >
                  <textarea
                    id="hash-text-input"
                    rows={5}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={t("Ketik atau tempel teks...", "Type or paste text...")}
                    spellCheck={false}
                    className={`${controlClass} py-2.5 font-mono text-xs leading-relaxed`}
                  />
                </Field>
              ) : (
                <div>
                  <Dropzone
                    accept="*/*"
                    onFiles={(incoming) => {
                      if (incoming[0]) setSelectedFile(incoming[0]);
                    }}
                    compact={Boolean(selectedFile)}
                    title={
                      selectedFile
                        ? selectedFile.name
                        : t("Tarik file apa saja ke sini", "Drop any file here")
                    }
                    hint={t(
                      `Batas maksimal ${formatBytes(MAX_HASH_FILE_BYTES)}. File dihitung langsung di perangkat.`,
                      `Maximum ${formatBytes(MAX_HASH_FILE_BYTES)}. Hashed locally on your device.`,
                    )}
                    buttonLabel={
                      selectedFile ? t("Ganti file", "Replace file") : t("Pilih file", "Select file")
                    }
                  />
                  {selectedFile ? (
                    <div className="mt-2 flex items-center justify-between text-xs text-paper-600">
                      <span>
                        {selectedFile.name} ({formatBytes(selectedFile.size)})
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {t("Hapus", "Remove")}
                      </Button>
                    </div>
                  ) : null}
                </div>
              )}

              {error ? (
                <div className="mt-4">
                  <Alert tone="danger" title={t("Gagal menghitung hash", "Hash error")}>
                    {error}
                  </Alert>
                </div>
              ) : null}

              {digest ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-paper-900">
                        {algorithm} {computing ? t("(menghitung...)", "(computing...)") : ""}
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
                    <code className="block break-all rounded-control border border-paper-200 bg-paper-50 p-3 font-mono text-xs text-paper-900">
                      {digest}
                    </code>
                  </div>

                  <Field
                    id="hash-compare"
                    label={t("Bandingkan dengan checksum resmi (opsional)", "Compare with expected checksum (optional)")}
                    hint={t(
                      "Tempel hash heksadesimal untuk memastikan integritas file.",
                      "Paste a hexadecimal hash to verify file integrity.",
                    )}
                  >
                    <TextInput
                      id="hash-compare"
                      value={expectedHash}
                      onChange={(e) => setExpectedHash(e.target.value)}
                      placeholder="e3b0c44298fc1c149afbf4c8996fb924..."
                      spellCheck={false}
                      className="font-mono text-xs"
                    />
                  </Field>

                  {comparison ? (
                    <div className="flex items-center gap-2">
                      {!comparison.validFormat ? (
                        <Badge tone="warning">
                          {t("Format heksadesimal tidak valid", "Invalid hex format")}
                        </Badge>
                      ) : comparison.match ? (
                        <Badge tone="success">
                          {t("Cocok (Integritas Terverifikasi)", "Match (Integrity Verified)")}
                        </Badge>
                      ) : (
                        <Badge tone="danger">
                          {t("Tidak Cocok (Berbeda)", "Mismatch (Different)")}
                        </Badge>
                      )}
                    </div>
                  ) : null}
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
                    "Menggunakan Web Crypto API (crypto.subtle.digest) langsung di perangkatmu. SHA-256 atau SHA-512 direkomendasikan untuk verifikasi keamanan.",
                    "Uses the Web Crypto API (crypto.subtle.digest) locally on your device. SHA-256 or SHA-512 is recommended for security checks.",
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
              <Fieldset legend={t("Algoritma hash", "Hash algorithm")}>
                <RadioChips
                  name="hash-alg"
                  label={t("Algoritma hash", "Hash algorithm")}
                  value={algorithm}
                  options={algorithmOptions}
                  onChange={(v) => setAlgorithm(v as HashAlgorithm)}
                />
              </Fieldset>

              {algorithm === "SHA-1" ? (
                <div className="mt-3">
                  <Alert tone="warning" title={t("Hanya untuk kompatibilitas", "Legacy only")}>
                    {t(
                      "SHA-1 sudah tidak aman dari bentrokan (collision). Gunakan SHA-256 atau SHA-512 untuk verifikasi keamanan.",
                      "SHA-1 is no longer collision-resistant. Use SHA-256 or SHA-512 for security verification.",
                    )}
                  </Alert>
                </div>
              ) : null}
            </AsideBlock>

            <WorkbenchNote>
              {t(
                "Cocok untuk mengecek checksum file unduhan (ISO, installer, arsip) sebelum dibuka.",
                "Great for verifying downloaded file checksums (ISOs, installers, archives) before opening them.",
              )}
            </WorkbenchNote>
          </>
        }
      />
    </ToolPage>
  );
}
