import { useState } from "react";
import { DocumentTool } from "../../components/tools/DocumentTool";
import { Fieldset, RadioChips } from "../../components/ui/Field";
import { useLocale } from "../../contexts/LocaleContext";
import { AppError } from "../../lib/errors/AppError";
import { abortedError } from "../../lib/types";
import {
  detectDelimiter,
  parseCsv,
  type CsvDelimiter,
} from "../../lib/doc/csv";
import { formatCount } from "../../lib/format/bytes";
import { baseName, withExtension } from "../../lib/format/names";
import { CSV_ACCEPT } from "../../lib/validation/files";

const DELIMITER_OPTIONS = [
  { value: "auto", label: "Otomatis" },
  { value: ",", label: "Koma ( , )" },
  { value: ";", label: "Titik koma ( ; )" },
  { value: "\t", label: "Tab" },
  { value: "|", label: "Pipa ( | )" },
];

const DELIMITER_NAMES: Record<CsvDelimiter, string> = {
  ",": "Koma ( , )",
  ";": "Titik koma ( ; )",
  "\t": "Tab",
  "|": "Pipa ( | )",
};

type OutputShape = "objects" | "arrays";

const NUMERIC = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

function coerce(value: string): string | number {
  if (!NUMERIC.test(value)) return value;
  if (value.replace("-", "").length > 15) return value;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : value;
}

function uniqueKey(base: string, fallback: string, used: Set<string>): string {
  const cleaned = base.trim() || fallback;
  if (!used.has(cleaned)) {
    used.add(cleaned);
    return cleaned;
  }
  let counter = 2;
  while (used.has(`${cleaned}_${counter}`)) counter += 1;
  const key = `${cleaned}_${counter}`;
  used.add(key);
  return key;
}

function buildJson(
  rows: string[][],
  header: boolean,
  shape: OutputShape,
): unknown {
  if (rows.length === 0) return [];

  if (shape === "arrays") {
    const body = header ? rows.slice(1) : rows;
    return body.map((row) => row.map(coerce));
  }

  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const dataRows = header ? rows.slice(1) : rows;
  const keys: string[] = [];
  const used = new Set<string>();

  if (header) {
    const nameRow = rows[0] ?? [];
    for (let index = 0; index < width; index += 1) {
      keys.push(
        uniqueKey(nameRow[index] ?? "", `kolom${index + 1}`, used),
      );
    }
  } else {
    for (let index = 0; index < width; index += 1) {
      keys.push(uniqueKey(`kolom${index + 1}`, `kolom${index + 1}`, used));
    }
  }

  return dataRows.map((row) => {
    const item: Record<string, string | number> = {};
    keys.forEach((key, index) => {
      item[key] = coerce(row[index] ?? "");
    });
    return item;
  });
}

export function CsvToJsonPage() {
  const { t } = useLocale();
  const [delimiterChoice, setDelimiterChoice] = useState<string>("auto");
  const [header, setHeader] = useState(true);
  const [shape, setShape] = useState<OutputShape>("objects");
  const [pretty, setPretty] = useState(true);

  const delimiterLabel =
    delimiterChoice === "auto"
      ? t("Otomatis", "Auto")
      : DELIMITER_NAMES[delimiterChoice as CsvDelimiter];

  return (
    <DocumentTool
      toolId="csv-to-json"
      docKind="csv"
      accept={CSV_ACCEPT}
      actionLabel={t("CSV ke JSON", "CSV to JSON")}
      processingLabel={t("Menyusun JSON", "Building JSON")}
      dropTitle={t("Tarik file CSV atau TXT ke sini", "Drop a CSV or TXT file here")}
      dropTitleSelected={t("Ganti file CSV", "Replace the CSV file")}
      dropHint={t(
        "Satu file CSV atau TXT berisi tabel, maksimal 25 MB.",
        "One CSV or delimited TXT file, up to 25 MB.",
      )}
      dropHintSelected={t(
        "File tabel siap diubah menjadi JSON.",
        "The table file is ready to convert to JSON.",
      )}
      buttonLabel={t("Pilih CSV", "Select CSV")}
      buttonLabelSelected={t("Ganti CSV", "Replace CSV")}
      countLabel={(file) =>
        t(`${formatCount(file.size)} / CSV`, `${formatCount(file.size)} / CSV`)
      }
      sideNote={t(
        "Nilai seperti 42 atau 3.14 ditulis sebagai angka; sisanya teks. Pratinjau menampilkan sebagian hasil.",
        "Values like 42 or 3.14 are written as numbers; the rest stays text. The preview shows only part of the output.",
      )}
      fileNote={t(
        "Jika nama kolom sama atau kosong, Utilo menambahkan akhiran angka agar properti tidak saling menimpa.",
        "If column names repeat or are empty, Utilo adds a numeric suffix so properties never overwrite each other.",
      )}
      renderOptions={(_file, disabled) => (
        <>
          <Fieldset legend={t("Bentuk keluaran", "Output shape")}>
            <RadioChips
              name="csv-to-json-shape"
              label={t("Bentuk keluaran", "Output shape")}
              value={shape}
              options={[
                { value: "objects", label: t("Objek", "Objects") },
                { value: "arrays", label: t("Array", "Arrays") },
              ]}
              onChange={(value) => setShape(value as OutputShape)}
              disabled={disabled}
            />
          </Fieldset>
          <Fieldset legend={t("Pemisah kolom", "Column delimiter")}>
            <RadioChips
              name="csv-to-json-delimiter"
              label={t("Pemisah kolom", "Column delimiter")}
              value={delimiterChoice}
              options={DELIMITER_OPTIONS.map((option) =>
                option.value === "auto"
                  ? { ...option, label: t("Otomatis", "Auto") }
                  : option,
              )}
              onChange={setDelimiterChoice}
              disabled={disabled}
            />
          </Fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={header}
              onChange={(event) => setHeader(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>
              {shape === "objects"
                ? t(
                    "Baris pertama adalah nama properti",
                    "First row holds property names",
                  )
                : t("Lewati baris pertama (judul)", "Skip the first row (header)")}
            </span>
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-paper-800">
            <input
              type="checkbox"
              checked={pretty}
              onChange={(event) => setPretty(event.target.checked)}
              disabled={disabled}
              className="h-5 w-5 accent-accent-solid"
            />
            <span>{t("JSON berformat (indentasi 2)", "Pretty-print JSON (2 spaces)")}</span>
          </label>
        </>
      )}
      renderSummary={(_file, defaults) => [
        ...defaults,
        {
          label: t("Bentuk", "Shape"),
          value:
            shape === "objects"
              ? t("Array of objects", "Array of objects")
              : t("Array of arrays", "Array of arrays"),
        },
        { label: t("Pemisah", "Delimiter"), value: delimiterLabel },
        {
          label: t("Baris judul", "Header row"),
          value: header ? t("Ya", "Yes") : t("Tidak", "No"),
        },
      ]}
      onRun={async (file, report, signal) => {
        report({
          value: 8,
          label: t("Membaca tabel...", "Reading the table..."),
        });
        const text = await file.file.text();
        if (signal.aborted) throw abortedError();
        const delimiter =
          delimiterChoice === "auto"
            ? detectDelimiter(text)
            : (delimiterChoice as CsvDelimiter);
        const rows = parseCsv(text, delimiter);
        const meaningful = rows.filter((row) =>
          row.some((cell) => cell.trim() !== ""),
        );
        if (meaningful.length === 0) {
          throw new AppError(
            "UTI-019",
            t(
              "File ini tidak berisi baris data yang bisa diubah.",
              "This file has no data rows that can be converted.",
            ),
          );
        }
        if (signal.aborted) throw abortedError();
        report({
          value: 45,
          label: t(
            `${formatCount(meaningful.length)} baris ditemukan.`,
            `${formatCount(meaningful.length)} rows found.`,
          ),
        });
        const data = buildJson(meaningful, header, shape);
        const dataCount = Array.isArray(data) ? data.length : 0;
        const output = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
        const prettyOutput = JSON.stringify(data, null, 2);
        report({
          value: 85,
          label: t("Menulis JSON...", "Writing JSON..."),
        });
        const previewText =
          prettyOutput.length > 3000
            ? `${prettyOutput.slice(0, 3000)}\n...`
            : prettyOutput;
        report({ value: 100, label: t("Selesai", "Done") });
        return {
          result: {
            name: withExtension(baseName(file.name), "json"),
            blob: new Blob([output], { type: "application/json;charset=utf-8" }),
            beforeBytes: file.size,
            afterBytes: new Blob([output]).size,
            note: t(
              `${formatCount(dataCount)} baris ${shape === "objects" ? "objek" : "array"}, pemisah ${delimiter === "\t" ? "tab" : `"${delimiter}"`}.`,
              `${formatCount(dataCount)} ${shape === "objects" ? "object" : "array"} rows, delimiter ${delimiter === "\t" ? "tab" : `"${delimiter}"`}.`,
            ),
          },
          preview: {
            label: t("Pratinjau JSON", "JSON preview"),
            text: previewText,
          },
        };
      }}
    />
  );
}
