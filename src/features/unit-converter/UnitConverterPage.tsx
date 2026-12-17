import { ArrowLeftRight, Ruler } from "lucide-react";
import { useMemo, useState } from "react";
import {
  AsideBlock,
  SummaryList,
  ToolWorkbench,
  WorkbenchNote,
} from "../../components/tools/ToolWorkbench";
import { ToolPage } from "../../components/tools/ToolPage";
import {
  controlClass,
  Field,
  Fieldset,
  RadioChips,
  SelectInput,
  TextInput,
} from "../../components/ui/Field";
import { getTool } from "../../content/tools";
import { useLocale } from "../../contexts/LocaleContext";
import { useStoredState } from "../../hooks/useStoredState";
import {
  convertToAll,
  UNIT_CATEGORIES,
  DEFAULT_FROM,
  DEFAULT_TO,
  convertUnit,
  type UnitCategory,
} from "../../lib/utility/units";

const CATEGORY_OPTIONS: { value: UnitCategory; label: string }[] = [
  { value: "length",      label: "Panjang" },
  { value: "weight",      label: "Berat" },
  { value: "temperature", label: "Suhu" },
  { value: "area",        label: "Luas" },
  { value: "volume",      label: "Volume" },
  { value: "speed",       label: "Kecepatan" },
  { value: "time",        label: "Waktu" },
  { value: "data",        label: "Data Digital" },
];

export function UnitConverterPage() {
  const { locale, t } = useLocale();
  const tool = getTool("unit-converter", locale);

  const [category, setCategory] = useStoredState<UnitCategory>(
    "utilo:unit:category",
    "length",
  );
  const [inputValue, setInputValue] = useState("1");
  const [fromUnit, setFromUnit] = useStoredState<string>(
    `utilo:unit:from:${category}`,
    DEFAULT_FROM[category],
  );
  const [toUnit, setToUnit] = useStoredState<string>(
    `utilo:unit:to:${category}`,
    DEFAULT_TO[category],
  );

  const units = UNIT_CATEGORIES[category].units;

  // Build select options
  const unitSelectOptions = units.map((u) => (
    <option key={u.id} value={u.id}>
      {u.labelShort} — {u.label}
    </option>
  ));

  // Single conversion result for the "to" unit
  const singleResult = useMemo(
    () => convertUnit(inputValue, fromUnit, toUnit, category),
    [inputValue, fromUnit, toUnit, category],
  );

  // All-unit table
  const allResults = useMemo(
    () => convertToAll(inputValue, fromUnit, category),
    [inputValue, fromUnit, category],
  );

  const fromDef = units.find((u) => u.id === fromUnit);
  const toDef = units.find((u) => u.id === toUnit);

  function handleSwap() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }

  function handleCategoryChange(cat: UnitCategory) {
    setCategory(cat);
    setFromUnit(DEFAULT_FROM[cat]);
    setToUnit(DEFAULT_TO[cat]);
    setInputValue("1");
  }

  const summaryItems = [
    { label: t("Kategori", "Category"), value: UNIT_CATEGORIES[category].label },
    { label: t("Dari", "From"), value: fromDef ? `${fromDef.labelShort} (${fromDef.label})` : "-" },
    { label: t("Ke", "To"), value: toDef ? `${toDef.labelShort} (${toDef.label})` : "-" },
    {
      label: t("Hasil", "Result"),
      value: singleResult.ok ? `${singleResult.formatted} ${toDef?.labelShort ?? ""}` : "-",
    },
  ];

  return (
    <ToolPage tool={tool}>
      <ToolWorkbench
        main={
          <>
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              {/* Category selector */}
              <Fieldset legend={t("Kategori satuan", "Unit category")}>
                <RadioChips
                  name="unit-category"
                  label={t("Kategori satuan", "Unit category")}
                  value={category}
                  options={CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
                  onChange={(v) => handleCategoryChange(v as UnitCategory)}
                />
              </Fieldset>
            </div>

            {/* Conversion form */}
            <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
              <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr]">
                {/* FROM */}
                <div className="space-y-3">
                  <Field
                    id="unit-from-unit"
                    label={t("Dari satuan", "From unit")}
                  >
                    <SelectInput
                      id="unit-from-unit"
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value)}
                    >
                      {unitSelectOptions}
                    </SelectInput>
                  </Field>
                  <Field
                    id="unit-from-value"
                    label={t("Nilai", "Value")}
                    error={
                      inputValue.trim() !== "" &&
                      !Number.isFinite(Number(inputValue.replace(",", ".")))
                        ? t("Masukkan angka yang valid.", "Enter a valid number.")
                        : undefined
                    }
                  >
                    <TextInput
                      id="unit-from-value"
                      type="text"
                      inputMode="decimal"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder="1"
                      aria-invalid={
                        inputValue.trim() !== "" &&
                        !Number.isFinite(Number(inputValue.replace(",", ".")))
                      }
                    />
                  </Field>
                </div>

                {/* Swap button */}
                <div className="flex items-center justify-center sm:pt-7">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label={t("Tukar satuan", "Swap units")}
                    className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-paper-400 bg-surface text-paper-700 transition-colors hover:bg-paper-100"
                  >
                    <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* TO */}
                <div className="space-y-3">
                  <Field
                    id="unit-to-unit"
                    label={t("Ke satuan", "To unit")}
                  >
                    <SelectInput
                      id="unit-to-unit"
                      value={toUnit}
                      onChange={(e) => setToUnit(e.target.value)}
                    >
                      {unitSelectOptions}
                    </SelectInput>
                  </Field>
                  {/* Result display */}
                  <div>
                    <p className="mb-2 block text-sm font-medium text-paper-900">
                      {t("Hasil", "Result")}
                    </p>
                    <div
                      className={`${controlClass} flex items-center bg-paper-50`}
                      role="status"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      {singleResult.ok ? (
                        <span className="num font-semibold text-accent-700">
                          {singleResult.formatted}{" "}
                          <span className="text-paper-500 font-normal">
                            {toDef?.labelShort}
                          </span>
                        </span>
                      ) : inputValue.trim() ? (
                        <span className="text-danger-500 text-xs">
                          {singleResult.error}
                        </span>
                      ) : (
                        <span className="text-paper-400">—</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* All-results table */}
            {inputValue.trim() && singleResult.ok ? (
              <div className="rounded-panel border border-paper-200 bg-surface p-4 shadow-card md:p-5">
                <h2 className="text-sm font-medium text-paper-900">
                  {t("Semua konversi", "All conversions")}
                </h2>
                <p className="mt-1 text-xs text-paper-600">
                  {t(
                    `${inputValue} ${fromDef?.labelShort ?? ""} dalam semua satuan ${UNIT_CATEGORIES[category].label.toLowerCase()}.`,
                    `${inputValue} ${fromDef?.labelShort ?? ""} in all ${UNIT_CATEGORIES[category].label.toLowerCase()} units.`,
                  )}
                </p>
                <div className="mt-3 overflow-hidden rounded-card border border-paper-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-paper-200 bg-paper-50">
                        <th className="px-4 py-2 text-left text-xs font-medium text-paper-600">
                          {t("Satuan", "Unit")}
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-paper-600">
                          {t("Nilai", "Value")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-paper-200">
                      {allResults.map(({ unit, result }) => (
                        <tr
                          key={unit.id}
                          className={
                            unit.id === toUnit
                              ? "bg-accent-50"
                              : unit.id === fromUnit
                                ? "bg-paper-100"
                                : ""
                          }
                        >
                          <td className="px-4 py-2.5">
                            <span className="font-medium text-paper-900">
                              {unit.labelShort}
                            </span>
                            <span className="ml-2 text-xs text-paper-500">
                              {unit.label}
                            </span>
                            {unit.id === fromUnit ? (
                              <span className="ml-2 rounded bg-paper-200 px-1 py-0.5 text-[10px] text-paper-800">
                                {t("masukan", "input")}
                              </span>
                            ) : unit.id === toUnit ? (
                              <span className="ml-2 rounded bg-accent-100 px-1 py-0.5 text-[10px] text-accent-700">
                                {t("terpilih", "selected")}
                              </span>
                            ) : null}
                          </td>
                          <td className="num px-4 py-2.5 text-right tabular-nums text-paper-900">
                            {result.ok ? result.formatted : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <div className="rounded-card border border-paper-200 bg-paper-100 p-4">
              <div className="flex items-start gap-3">
                <Ruler
                  className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-paper-600">
                  {t(
                    "Konversi memakai faktor standar internasional dan tidak mengirim data ke server.",
                    "Conversions use internationally standard factors and send no data to a server.",
                  )}
                </p>
              </div>
            </div>
          </>
        }
        aside={
          <>
            <SummaryList items={summaryItems} />
            {!singleResult.ok && inputValue.trim() ? (
              <AsideBlock>
                <WorkbenchNote>{singleResult.error}</WorkbenchNote>
              </AsideBlock>
            ) : null}
          </>
        }
      />
    </ToolPage>
  );
}
