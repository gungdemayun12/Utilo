import { Check, Copy, Palette } from "lucide-react";
import { useEffect, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import { controlClass, Field, TextInput } from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import {
  contrastColor,
  parseHex,
  parseHsl,
  parseRgb,
  type RgbColor,
  type HslColor,
} from "../../lib/utility/color";

type ResolvedColor = {
  hex: string;
  rgb: RgbColor;
  hsl: HslColor;
};

type CopiedField = "hex" | "rgb" | "hsl" | null;

export function ColorConverterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("color-converter", locale);

  // Raw field strings
  const [hexInput, setHexInput] = useState("#3b82f6");
  const [rInput, setRInput] = useState("59");
  const [gInput, setGInput] = useState("130");
  const [bInput, setBInput] = useState("246");
  const [hInput, setHInput] = useState("217");
  const [sInput, setSInput] = useState("91");
  const [lInput, setLInput] = useState("60");

  const [lastSource, setLastSource] = useState<"hex" | "rgb" | "hsl">("hex");
  const [copiedField, setCopiedField] = useState<CopiedField>(null);

  // Parse from last source
  let resolved: ResolvedColor | null = null;
  let parseError: string | null = null;

  if (lastSource === "hex") {
    const result = parseHex(hexInput);
    if (result.ok) resolved = result;
    else parseError = result.error;
  } else if (lastSource === "rgb") {
    const result = parseRgb(rInput, gInput, bInput);
    if (result.ok) resolved = result;
    else parseError = result.error;
  } else {
    const result = parseHsl(hInput, sInput, lInput);
    if (result.ok) resolved = result;
    else parseError = result.error;
  }

  // When resolved updates, sync all fields except the source.
  useEffect(() => {
    if (!resolved) return;
    if (lastSource !== "hex") setHexInput(resolved.hex);
    if (lastSource !== "rgb") {
      setRInput(String(resolved.rgb.r));
      setGInput(String(resolved.rgb.g));
      setBInput(String(resolved.rgb.b));
    }
    if (lastSource !== "hsl") {
      setHInput(String(resolved.hsl.h));
      setSInput(String(resolved.hsl.s));
      setLInput(String(resolved.hsl.l));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved?.hex, lastSource]);

  async function copyText(text: string, field: CopiedField) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard not available
    }
  }

  const previewBg = resolved?.hex ?? "#cccccc";
  const previewFg = resolved ? contrastColor(resolved.hex) : "#000000";

  const summaryItems = resolved
    ? [
        { label: "HEX", value: resolved.hex.toUpperCase() },
        {
          label: "RGB",
          value: `rgb(${resolved.rgb.r}, ${resolved.rgb.g}, ${resolved.rgb.b})`,
        },
        {
          label: "HSL",
          value: `hsl(${resolved.hsl.h}, ${resolved.hsl.s}%, ${resolved.hsl.l}%)`,
        },
      ]
    : [];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            {/* Color preview swatch */}
            <div
              className="flex h-28 w-full items-center justify-center rounded-panel border border-paper-200 shadow-card transition-colors duration-150"
              style={{ backgroundColor: previewBg }}
              aria-hidden="true"
            >
              {resolved ? (
                <span
                  className="font-mono text-lg font-semibold tracking-wide"
                  style={{ color: previewFg }}
                >
                  {resolved.hex.toUpperCase()}
                </span>
              ) : null}
            </div>

            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              {/* HEX input */}
              <Field
                id="color-hex"
                label="HEX"
                hint={t("Contoh: #3b82f6 atau #fff", "Example: #3b82f6 or #fff")}
                error={lastSource === "hex" && parseError ? parseError : undefined}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={resolved?.hex ?? "#cccccc"}
                    onChange={(e) => {
                      setHexInput(e.target.value);
                      setLastSource("hex");
                      setCopiedField(null);
                    }}
                    aria-label={t("Pilih warna dari palet", "Pick color from palette")}
                    className="h-11 w-12 cursor-pointer rounded-control border border-paper-500 bg-transparent p-1"
                  />
                  <TextInput
                    id="color-hex"
                    type="text"
                    value={hexInput}
                    onChange={(e) => {
                      setHexInput(e.target.value);
                      setLastSource("hex");
                      setCopiedField(null);
                    }}
                    placeholder="#3b82f6"
                    className="font-mono"
                    aria-invalid={lastSource === "hex" && Boolean(parseError)}
                  />
                  <button
                    type="button"
                    onClick={() => void copyText(resolved?.hex.toUpperCase() ?? "", "hex")}
                    disabled={!resolved}
                    aria-label={
                      copiedField === "hex"
                        ? t("Disalin", "Copied")
                        : t("Salin HEX", "Copy HEX")
                    }
                    className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-paper-400 text-paper-600 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copiedField === "hex" ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>

              {/* RGB inputs */}
              <div className="mt-4">
                <div className="flex items-end justify-between gap-2">
                  <p className="text-sm font-medium text-paper-900">RGB</p>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        resolved
                          ? `rgb(${resolved.rgb.r}, ${resolved.rgb.g}, ${resolved.rgb.b})`
                          : "",
                        "rgb",
                      )
                    }
                    disabled={!resolved}
                    aria-label={
                      copiedField === "rgb"
                        ? t("Disalin", "Copied")
                        : t("Salin RGB", "Copy RGB")
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-control border border-paper-400 px-2.5 text-xs text-paper-600 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {copiedField === "rgb" ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {t("Salin", "Copy")}
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "color-r", label: "R", value: rInput, setter: setRInput, min: 0, max: 255 },
                      { id: "color-g", label: "G", value: gInput, setter: setGInput, min: 0, max: 255 },
                      { id: "color-b", label: "B", value: bInput, setter: setBInput, min: 0, max: 255 },
                    ] as const
                  ).map(({ id, label, value, setter, min, max }) => (
                    <div key={id}>
                      <label htmlFor={id} className="text-xs text-paper-600">
                        {label}
                      </label>
                      <input
                        id={id}
                        type="number"
                        inputMode="numeric"
                        min={min}
                        max={max}
                        value={value}
                        onChange={(e) => {
                          setter(e.target.value);
                          setLastSource("rgb");
                          setCopiedField(null);
                        }}
                        className={`${controlClass} mt-1 font-mono`}
                        aria-label={label}
                        aria-invalid={lastSource === "rgb" && Boolean(parseError)}
                      />
                    </div>
                  ))}
                </div>
                {lastSource === "rgb" && parseError ? (
                  <p className="mt-2 text-xs text-danger-500" role="alert">
                    {parseError}
                  </p>
                ) : null}
              </div>

              {/* HSL inputs */}
              <div className="mt-4">
                <div className="flex items-end justify-between gap-2">
                  <p className="text-sm font-medium text-paper-900">HSL</p>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(
                        resolved
                          ? `hsl(${resolved.hsl.h}, ${resolved.hsl.s}%, ${resolved.hsl.l}%)`
                          : "",
                        "hsl",
                      )
                    }
                    disabled={!resolved}
                    aria-label={
                      copiedField === "hsl"
                        ? t("Disalin", "Copied")
                        : t("Salin HSL", "Copy HSL")
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-control border border-paper-400 px-2.5 text-xs text-paper-600 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                  >
                    {copiedField === "hsl" ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {t("Salin", "Copy")}
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "color-h", label: "H (0-360)", value: hInput, setter: setHInput },
                      { id: "color-s", label: "S (0-100)", value: sInput, setter: setSInput },
                      { id: "color-l", label: "L (0-100)", value: lInput, setter: setLInput },
                    ] as const
                  ).map(({ id, label, value, setter }) => (
                    <div key={id}>
                      <label htmlFor={id} className="text-xs text-paper-600">
                        {label}
                      </label>
                      <input
                        id={id}
                        type="number"
                        inputMode="numeric"
                        value={value}
                        onChange={(e) => {
                          setter(e.target.value);
                          setLastSource("hsl");
                          setCopiedField(null);
                        }}
                        className={`${controlClass} mt-1 font-mono`}
                        aria-label={label}
                        aria-invalid={lastSource === "hsl" && Boolean(parseError)}
                      />
                    </div>
                  ))}
                </div>
                {lastSource === "hsl" && parseError ? (
                  <p className="mt-2 text-xs text-danger-500" role="alert">
                    {parseError}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Palette
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Hanya mendukung warna solid RGB. Alpha/opacity tidak dikonversi.",
                    "Only solid RGB colours are supported. Alpha/opacity is not converted.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            {resolved ? (
              <SummaryList items={summaryItems} />
            ) : (
              <AsideBlock>
                <WorkbenchNote>
                  {parseError ??
                    t(
                      "Masukkan nilai warna di salah satu kolom.",
                      "Enter a colour value in any field.",
                    )}
                </WorkbenchNote>
              </AsideBlock>
            )}
          </>
        }
      />
    </ToolPage>
  );
}
