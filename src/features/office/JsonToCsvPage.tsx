import { useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import type { CsvDelimiter } from "../../lib/doc/csv";
import {
  jsonToCsv,
  type JsonToCsvMode,
} from "../../lib/doc/jsonToCsv";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { abortedError } from "../../lib/types";
import { JSON_ACCEPT } from "../../lib/validation/files";

const PREVIEW_LIMIT = 6_000;

const DELIMITER_OPTIONS = [
  { value: ",", label: "Koma ( , )" },
  { value: ";", label: "Titik koma ( ; )" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipa ( | )" },
];

const MODE_LABELS: Record<JsonToCsvMode, { id: string; en: string }> = {
  objects: { id: "array objek", en: "array of objects" },
  arrays: { id: "array baris", en: "array of arrays" },
  object: { id: "objek tunggal", en: "single object" },
  values: { id: "daftar nilai", en: "list of values" },
};

export function JsonToCsvPage() {
  const { t } = useLocale();
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(",");
  const [header, setHeader] = useState(true);
  const [flatten, setFlatten] = useState(true);

  const delimiterLabel = delimiter === "\t" ? "Tab" : delimiter;

  return (
    <DocumentTool
      toolId="json-to-csv"
      docKind="json"
      accept={JSON_ACCEPT}
      actionLabel={t("JSON ke CSV", "JSON to CSV")}
      processingLabel={t("Menulis CSV", "Writing CSV")}
      dropTitle={t("Tarik file JSON ke sini", "Drop a JSON file here")}
      dropTitleSelected={t("Ganti file JSON", "Replace the JSON file")}
      dropHint={t(
        "Satu file .json, maksimal 25 MB. Bisa berisi array objek, array baris, atau satu objek.",
        "One .json file, up to 25 MB. Works with arrays of objects, arrays of rows, or a single object.",
      )}
      dropHintSelected={t(
        "File JSON siap diubah menjadi CSV.",
        "The JSON file is ready to convert to CSV.",
      )}
      buttonLabel={t("Pilih JSON", "Select JSON")}
      buttonLabelSelected={t("Ganti JSON", "Replace JSON")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / JSON`, `${formatCount(file.size)} / JSON`)
      }
      sideNote={t(
        "Nama kolom diambil dari semua kunci yang muncul di data. Kunci yang hilang di sebagian baris dikosongkan.",
        "Column names come from every key that appears in the data. Missing keys are left blank in that row.",
      )}
      fileNote={t(
        "JSON harus berupa array atau objek, bukan teks atau angka lepas.",
        "JSON must be an array or an object, not a bare string or number.",
      )}
      renderOptions={(_file, disabled) => (
        <>
          <Fieldset legend={t("Pemisah kolom", "Column delimiter")}>
            <RadioChips
              name="json-to-csv-delimiter"
              label={t("Pemisah kolom", "Column delimiter")}
              value={delimiter}
              options={DELIMITER_OPTIONS}
              onChange={(value) => setDelimiter(value as CsvDelimiter)}
              disabled={disabled}
            />
          </Fieldset>

          <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={header}
              onChange={(event) => setHeader(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("Tulis baris judul kolom", "Write a column header row")}</span>
          </label>

          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={flatten}
              onChange={(event) => setFlatten(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>
              {t(
                "Ratakan objek bertingkat dengan titik",
                "Flatten nested objects with dots",
              )}
            </span>
          </label>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        { label: t("Pemisah", "Delimiter"), value: delimiterLabel },
        {
          label: t("Baris judul", "Header row"),
          value: header ? t("Ya", "Yes") : t("Tidak", "No"),
        },
        {
          label: t("Objek bertingkat", "Nested objects"),
          value: flatten ? t("Diratakan", "Flattened") : t("JSON", "JSON"),
        },
      ]}
      onRun={async (file, _report, signal) => {
        const text = await file.file.text();
        if (signal.aborted) {
          throw abortedError();
        }
        const output = jsonToCsv(text, { delimiter, header, flatten });
        const blob = new Blob([output.text], {
          type: "text/csv;charset=utf-8",
        });
        const modeLabel = MODE_LABELS[output.mode];
        const note = t(
          `${formatCount(output.rows)} baris, ${formatCount(output.columns)} kolom, format ${modeLabel.id}.`,
          `${formatCount(output.rows)} rows, ${formatCount(output.columns)} columns, ${modeLabel.en} format.`,
        );
        const previewText =
          output.text.length > PREVIEW_LIMIT
            ? `${output.text.slice(0, PREVIEW_LIMIT)}\n...`
            : output.text;
        return {
          result: {
            name: withExtension(baseName(file.name), "csv"),
            blob,
            beforeBytes: file.size,
            afterBytes: blob.size,
            note,
          },
          preview: {
            label: t("Pratinjau CSV", "CSV preview"),
            text: previewText,
          },
        };
      }}
    />
  );
}
