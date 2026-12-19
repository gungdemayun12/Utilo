import type { CSSProperties, ReactNode } from "react";
import { useLocale } from "../../contexts/LocaleContext";
import {
  INVOICE_LIMITS,
  formatDateLabel,
  formatMoney,
  formatQuantity,
  invoiceMetrics,
  invoiceTotals,
  parseAmount,
  type InvoiceAccent,
  type InvoiceData,
  type InvoicePaper,
  type InvoiceTemplate,
} from "../../lib/pdf/invoice";

export type InvoiceStyleOptions = {
  template: InvoiceTemplate;
  paper: InvoicePaper;
  accent: InvoiceAccent;
};

type InvoicePreviewProps = {
  data: InvoiceData;
  options: InvoiceStyleOptions;
};

const MUTED = "#6b675f";
const HAIRLINE = "#e2ddd2";
const INK = "#1c1b18";

export function InvoicePreview({ data, options }: InvoicePreviewProps) {
  const { t } = useLocale();
  const m = invoiceMetrics(options);
  const scale = 100 / m.pageWidth;
  const pt = (value: number) => `${(value * scale).toFixed(3)}cqw`;
  const pageRatio = (m.pageHeight / m.pageWidth) * 100;
  const accent = m.accentHex;
  const serif = options.template === "klasik";
  const fontFamily = serif
    ? '"Instrument Serif", Georgia, serif'
    : '"Instrument Sans", ui-sans-serif, system-ui, sans-serif';

  const businessName = data.businessName.trim() || t("Nama Usaha", "Business Name");
  const detailLines = data.businessDetail
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const metaPairs: Array<[string, string]> = [];
  if (data.invoiceNumber.trim()) {
    metaPairs.push([t("Nomor", "No."), data.invoiceNumber.trim()]);
  }
  if (data.issueDate.trim()) metaPairs.push([t("Tanggal", "Date"), formatDateLabel(data.issueDate)]);
  if (data.dueDate.trim()) metaPairs.push([t("Jatuh tempo", "Due"), formatDateLabel(data.dueDate)]);

  const items = data.items
    .filter(
      (item) =>
        item.description.trim().length > 0 || parseAmount(item.price) !== 0,
    )
    .slice(0, INVOICE_LIMITS.items);

  const totals = invoiceTotals(data);
  const label = t("FAKTUR", "INVOICE");

  const labelStyle = (color: string): CSSProperties => ({
    fontSize: pt(m.small),
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color,
  });

  const metaList = (color = MUTED) => (
    <div style={{ display: "grid", gap: pt(2), justifyItems: "end" }}>
      {metaPairs.map(([key, value]) => (
        <p key={key} style={{ fontSize: pt(m.small), color, whiteSpace: "nowrap" }}>
          <span style={{ color }}>{key}: </span>
          {value}
        </p>
      ))}
    </div>
  );

  const billTo = (
    <div style={{ minWidth: 0 }}>
      <p style={labelStyle(MUTED)}>{t("Ditagihkan kepada", "Bill to")}</p>
      <p
        style={{
          marginTop: pt(3),
          fontSize: pt(m.body + 1),
          fontWeight: 700,
          color: data.clientName.trim() ? INK : "#a8a196",
        }}
      >
        {data.clientName.trim() || t("Nama klien", "Client name")}
      </p>
      {data.clientDetail.trim() ? (
        <p
          style={{
            marginTop: pt(1.5),
            fontSize: pt(m.small),
            lineHeight: 1.4,
            color: MUTED,
            whiteSpace: "pre-line",
          }}
        >
          {data.clientDetail.trim()}
        </p>
      ) : null}
    </div>
  );

  const tableHeadBg = options.template === "tegas" ? accent : "transparent";
  const tableHeadColor =
    options.template === "tegas" ? "#ffffff" : options.template === "garis" ? INK : INK;
  const tableBorderTop =
    options.template === "garis"
      ? `1.5px solid ${accent}`
      : options.template === "tegas"
        ? "none"
        : `1px solid ${INK}`;
  const tableBorderBottom =
    options.template === "garis" ? `0.6px solid ${HAIRLINE}` : "none";

  const itemsTable = (
    <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
      <colgroup>
        <col />
        <col style={{ width: "16%" }} />
        <col style={{ width: "24%" }} />
        <col style={{ width: "24%" }} />
      </colgroup>
      <thead>
        <tr
          style={{
            backgroundColor: tableHeadBg,
            borderTop: tableBorderTop,
            borderBottom: tableBorderBottom,
          }}
        >
          <th
            style={{
              textAlign: "left",
              padding: `${pt(options.template === "tegas" ? 5 : 4)} ${pt(options.template === "tegas" ? 6 : 0)}`,
              fontSize: pt(m.small),
              fontWeight: 700,
              color: tableHeadColor,
            }}
          >
            {t("Deskripsi", "Description")}
          </th>
          <th
            style={{
              textAlign: "right",
              fontSize: pt(m.small),
              fontWeight: 700,
              color: tableHeadColor,
            }}
          >
            {t("Jumlah", "Qty")}
          </th>
          <th
            style={{
              textAlign: "right",
              fontSize: pt(m.small),
              fontWeight: 700,
              color: tableHeadColor,
            }}
          >
            {t("Harga", "Price")}
          </th>
          <th
            style={{
              textAlign: "right",
              paddingRight: pt(options.template === "tegas" ? 6 : 0),
              fontSize: pt(m.small),
              fontWeight: 700,
              color: tableHeadColor,
            }}
          >
            {t("Total", "Amount")}
          </th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td
              colSpan={4}
              style={{
                paddingTop: pt(8),
                paddingBottom: pt(8),
                fontSize: pt(m.body),
                color: "#a8a196",
              }}
            >
              {t("Belum ada rincian.", "No line items yet.")}
            </td>
          </tr>
        ) : (
          items.map((item, index) => {
            const quantity = parseAmount(item.quantity);
            const price = parseAmount(item.price);
            const amount = quantity * price;
            return (
              <tr key={`item-${index}`} style={{ borderBottom: `0.5px solid ${HAIRLINE}` }}>
                <td
                  style={{
                    padding: `${pt(5)} ${pt(options.template === "tegas" ? 6 : 0)}`,
                    fontSize: pt(m.body),
                    color: INK,
                    verticalAlign: "top",
                    overflowWrap: "anywhere",
                  }}
                >
                  {item.description.trim() || "-"}
                </td>
                <td
                  style={{
                    textAlign: "right",
                    fontSize: pt(m.body),
                    color: INK,
                    verticalAlign: "top",
                  }}
                >
                  {formatQuantity(quantity)}
                </td>
                <td
                  style={{
                    textAlign: "right",
                    fontSize: pt(m.body),
                    color: INK,
                    verticalAlign: "top",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatMoney(price, data.currency)}
                </td>
                <td
                  style={{
                    textAlign: "right",
                    paddingRight: pt(options.template === "tegas" ? 6 : 0),
                    fontSize: pt(m.body),
                    fontWeight: 700,
                    color: INK,
                    verticalAlign: "top",
                    whiteSpace: "nowrap",
                  }}
                >
                  {formatMoney(amount, data.currency)}
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const totalRows: Array<[string, string]> = [
    [t("Subtotal", "Subtotal"), formatMoney(totals.subtotal, data.currency)],
  ];
  if (totals.discount > 0) {
    totalRows.push([t("Diskon", "Discount"), `- ${formatMoney(totals.discount, data.currency)}`]);
  }
  if (totals.tax > 0) {
    const percent = formatQuantity(Math.max(0, parseAmount(data.taxPercent)));
    totalRows.push([`${t("Pajak", "Tax")} (${percent}%)`, formatMoney(totals.tax, data.currency)]);
  }

  const totalsBlock = (
    <div style={{ marginLeft: "auto", width: "56%", marginTop: pt(8) }}>
      <div style={{ borderTop: `0.6px solid ${HAIRLINE}`, paddingTop: pt(5) }}>
        {totalRows.map(([key, value]) => (
          <div
            key={key}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: pt(8),
              fontSize: pt(m.body),
              color: MUTED,
              paddingBottom: pt(3),
            }}
          >
            <span>{key}</span>
            <span style={{ whiteSpace: "nowrap" }}>{value}</span>
          </div>
        ))}
        <div
          style={{
            marginTop: pt(3),
            padding: options.template === "tegas" ? `${pt(4)} ${pt(6)}` : `${pt(5)} 0`,
            backgroundColor: options.template === "tegas" ? accent : "transparent",
            borderTop: options.template === "tegas" ? "none" : `1px solid ${accent}`,
            display: "flex",
            justifyContent: "space-between",
            gap: pt(8),
            alignItems: "baseline",
          }}
        >
          <span
            style={{
              fontSize: pt(m.body + 1),
              fontWeight: 700,
              color: options.template === "tegas" ? "#ffffff" : INK,
            }}
          >
            {t("Total", "Total")}
          </span>
          <span
            style={{
              fontSize: pt(m.body + 1),
              fontWeight: 700,
              whiteSpace: "nowrap",
              color: options.template === "tegas" ? "#ffffff" : accent,
            }}
          >
            {formatMoney(totals.total, data.currency)}
          </span>
        </div>
      </div>
    </div>
  );

  const notesBlock = data.notes.trim() ? (
    <div style={{ marginTop: pt(12), maxWidth: "72%" }}>
      <p style={labelStyle(options.template === "tegas" ? accent : MUTED)}>
        {t("Catatan", "Notes")}
      </p>
      <p
        style={{
          marginTop: pt(3),
          fontSize: pt(m.small),
          lineHeight: 1.45,
          color: MUTED,
          whiteSpace: "pre-line",
        }}
      >
        {data.notes.trim()}
      </p>
    </div>
  ) : null;

  const footer = data.footerNote.trim() ? (
    <p
      style={{
        marginTop: pt(10),
        textAlign: "center",
        fontSize: pt(m.small * 0.95),
        fontStyle: serif ? "italic" : "normal",
        color: MUTED,
      }}
    >
      {data.footerNote.split("\n")[0].trim()}
    </p>
  ) : null;

  // ——— Header per template ———
  let header: ReactNode;
  let infoRow: ReactNode;

  if (options.template === "tegas") {
    header = (
      <div
        style={{
          backgroundColor: accent,
          padding: `${pt(m.margin * 0.7)} ${pt(m.margin)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: pt(16),
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: pt(m.name), fontWeight: 700, color: "#ffffff", lineHeight: 1.1 }}>
            {businessName}
          </p>
          {detailLines[0] ? (
            <p style={{ marginTop: pt(3), fontSize: pt(m.small), color: "rgba(255,255,255,0.85)" }}>
              {detailLines[0]}
            </p>
          ) : null}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <p style={{ fontSize: pt(m.title), fontWeight: 700, color: "#ffffff", lineHeight: 1 }}>
            {label}
          </p>
          {data.invoiceNumber.trim() ? (
            <p style={{ marginTop: pt(3), fontSize: pt(m.small), color: "rgba(255,255,255,0.85)" }}>
              {data.invoiceNumber.trim()}
            </p>
          ) : null}
        </div>
      </div>
    );
    infoRow = (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: pt(16),
          marginTop: pt(16),
        }}
      >
        {billTo}
        {metaList()}
      </div>
    );
  } else if (options.template === "klasik") {
    header = (
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: pt(m.name), fontWeight: 700, color: INK, lineHeight: 1.1 }}>
          {businessName}
        </p>
        {detailLines.length > 0 ? (
          <p
            style={{
              marginTop: pt(3),
              fontSize: pt(m.small),
              color: MUTED,
              lineHeight: 1.35,
              whiteSpace: "pre-line",
            }}
          >
            {detailLines.join("\n")}
          </p>
        ) : null}
        <div
          style={{
            marginTop: pt(8),
            borderTop: `1px solid ${accent}`,
            paddingTop: pt(2),
            borderBottom: `0.5px solid ${HAIRLINE}`,
          }}
        />
      </div>
    );
    infoRow = (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: pt(16),
          marginTop: pt(16),
        }}
      >
        {billTo}
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: pt(m.title), fontStyle: "italic", color: accent, marginBottom: pt(3) }}>
            {label}
          </p>
          {metaList()}
        </div>
      </div>
    );
  } else {
    header = (
      <div
        style={{
          paddingTop: pt(options.template === "garis" ? 8 : 0),
          borderTop: options.template === "garis" ? `3px solid ${accent}` : "none",
          paddingBottom: pt(8),
          borderBottom: `0.8px solid ${options.template === "garis" ? accent : HAIRLINE}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: pt(16),
        }}
      >
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: pt(m.name), fontWeight: 700, color: INK, lineHeight: 1.1 }}>
            {businessName}
          </p>
          {detailLines.length > 0 ? (
            <p
              style={{
                marginTop: pt(3),
                fontSize: pt(m.small),
                color: MUTED,
                lineHeight: 1.35,
                whiteSpace: "pre-line",
              }}
            >
              {detailLines.join("\n")}
            </p>
          ) : null}
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <p style={{ fontSize: pt(m.title), fontWeight: 700, color: accent, lineHeight: 1 }}>
            {label}
          </p>
          <div style={{ marginTop: pt(4) }}>{metaList()}</div>
        </div>
      </div>
    );
    infoRow = <div style={{ marginTop: pt(14) }}>{billTo}</div>;
  }

  return (
    <figure className="min-w-0">
      <div style={{ containerType: "inline-size" }}>
        <div
          className="mx-auto w-full overflow-hidden rounded-[6px] border border-paper-300 bg-white shadow-card"
          style={
            {
              minHeight: `${pageRatio}cqw`,
              fontFamily,
              color: INK,
              display: "flex",
              flexDirection: "column",
            } as CSSProperties
          }
        >
          {header}
          <div style={{ padding: `${pt(m.margin * 0.6)} ${pt(m.margin)} ${pt(m.margin)}`, flex: 1 }}>
            {infoRow}
            <div style={{ marginTop: pt(16) }}>{itemsTable}</div>
            {totalsBlock}
            {notesBlock}
            {footer}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-3 text-[11px] leading-relaxed text-paper-600">
        <span>
          {t(
            "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti terlihat setelah PDF dibuat.",
            "The preview follows the paper width. Exact page count appears once the PDF is built.",
          )}
        </span>
        <span className="num shrink-0 text-paper-500">
          {options.paper === "f4" ? "F4" : options.paper === "letter" ? "Letter" : "A4"}
        </span>
      </figcaption>
    </figure>
  );
}
