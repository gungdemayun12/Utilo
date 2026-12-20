import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Minus,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Faq } from "../../components/tools/Faq";
import { getHomeFaq } from "../../content/toolCopy";
import {
  getTools,
  type ToolCategory,
  type ToolDefinition,
} from "../../content/tools";
import { getRouteSeo } from "../../content/seo";
import { useLocale } from "../../contexts/LocaleContext";
import { formatBytes, formatPercent, reductionPercent } from "../../lib/format/bytes";
import { faqSchema, websiteSchema } from "../../lib/seo/schema";
import { Seo } from "../../lib/seo/Seo";

const SAMPLE_BEFORE = 2.4 * 1024 * 1024;
const SAMPLE_AFTER = 480 * 1024;
const SAMPLE_REDUCTION = reductionPercent(SAMPLE_BEFORE, SAMPLE_AFTER);

const BUTTON_BASE =
  "inline-flex min-h-13 items-center justify-center gap-2 rounded-control px-5 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500";

function categoryLabel(category: ToolCategory, locale: "id" | "en") {
  switch (category) {
    case "pdf":
      return "PDF";
    case "office":
      return "Office";
    case "image":
      return locale === "en" ? "Images" : "Gambar";
    case "document":
      return locale === "en" ? "Docs" : "Dokumen";
    case "utility":
      return locale === "en" ? "Utilities" : "Utilitas";
  }
}

const QUICK_START = [
  {
    route: "/kompres-pdf",
    id: "Kompres PDF",
    en: "Compress PDF",
    noteId: "200 KB sampai 2 MB",
    noteEn: "200 KB to 2 MB target",
  },
  {
    route: "/pdf-ke-word",
    id: "PDF ke Word",
    en: "PDF to Word",
    noteId: "Ambil teks ke file .docx",
    noteEn: "Pull the text into .docx",
  },
  {
    route: "/gambar-ke-pdf",
    id: "Gambar ke PDF",
    en: "Images to PDF",
    noteId: "Susun JPG atau PNG",
    noteEn: "Arrange JPG or PNG",
  },
  {
    route: "/tanda-tangan",
    id: "Tanda tangan",
    en: "Signature",
    noteId: "Hasil PNG transparan",
    noteEn: "Transparent PNG output",
  },
];

type CardVariant = "grid" | "lead" | "row";

function ToolCard({
  tool,
  meta,
  variant = "grid",
}: {
  tool: ToolDefinition;
  meta: string;
  variant?: CardVariant;
}) {
  const { t } = useLocale();
  const Icon = tool.icon;

  if (variant === "row") {
    return (
      <Link
        to={tool.route}
        className="group flex min-h-14 min-w-0 items-center gap-3 border-b border-paper-200 py-2.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-paper-300 bg-paper-50 text-paper-600 transition-colors duration-150 group-hover:border-accent-400 group-hover:text-accent-700">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-paper-900 group-hover:text-accent-700">
            {tool.name}
          </span>
          <span className="mt-0.5 block line-clamp-2 text-xs leading-relaxed text-paper-600">
            {tool.description}
          </span>
        </span>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-paper-400 transition-colors duration-150 group-hover:text-accent-700"
          aria-hidden="true"
        />
      </Link>
    );
  }

  if (variant === "lead") {
    return (
      <Link
        to={tool.route}
        className="group flex h-full flex-col rounded-card border border-paper-400 bg-surface p-5 transition-colors duration-150 hover:border-accent-500 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-paper-300 bg-paper-50 text-paper-700 transition-colors duration-150 group-hover:border-accent-400 group-hover:bg-surface group-hover:text-accent-700">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="num text-[10px] uppercase tracking-[0.08em] text-paper-500">
            {meta}
          </span>
        </div>
        <h3 className="mt-5 font-display text-[27px] leading-[1.05] tracking-tight text-paper-900">
          {tool.name}
        </h3>
        <p className="mt-2.5 text-[13px] leading-relaxed text-paper-600">
          {tool.detail}
        </p>
        <span className="mt-auto flex min-h-11 items-end justify-between gap-3 pt-6">
          <span className="border-b border-accent-400 pb-0.5 text-xs font-medium text-accent-700">
            {t("Mulai dari sini", "Start here")}
          </span>
          <ArrowRight
            className="h-4 w-4 text-accent-700 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </Link>
    );
  }

  return (
    <Link
      to={tool.route}
      className="group flex h-full items-center gap-3.5 rounded-card border border-paper-400 bg-surface p-4 transition-[border-color,background-color,transform] duration-150 hover:border-accent-500 hover:bg-accent-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 sm:flex-col sm:items-stretch sm:p-5 motion-safe:hover:-translate-y-0.5"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-paper-300 bg-paper-50 text-paper-700 transition-colors duration-150 group-hover:border-accent-400 group-hover:bg-surface group-hover:text-accent-700">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col sm:mt-4">
        <h3 className="text-[15px] font-medium leading-snug text-paper-900">
          {tool.name}
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-paper-600 sm:text-xs">
          {tool.description}
        </p>
        <div className="mt-auto hidden sm:block">
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-paper-200 pt-3">
            <span className="num text-[10px] uppercase tracking-[0.08em] text-paper-500">
              {meta}
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-paper-400 transition-colors duration-150 group-hover:text-accent-700"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-paper-400 transition-colors duration-150 group-hover:text-accent-700 sm:hidden"
        aria-hidden="true"
      />
    </Link>
  );
}

function ToolGroup({
  id,
  index,
  title,
  count,
  description,
  tools,
  subtitle,
  layout = "grid",
}: {
  id: string;
  index: string;
  title: string;
  count: number;
  description: string;
  tools: ToolDefinition[];
  subtitle?: string;
  layout?: "grid" | "lead" | "rows";
}) {
  const { locale, t } = useLocale();

  return (
    <section id={id} className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2 border-t border-paper-900 pt-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="num text-[11px] font-medium tracking-[0.08em] text-accent-700">
            {index}
          </span>
          <h3 className="font-display text-[28px] leading-none tracking-tight text-paper-900 md:text-[32px]">
            {title}
          </h3>
          {subtitle ? (
            <span className="text-xs leading-relaxed text-paper-500">
              {subtitle}
            </span>
          ) : null}
        </div>
        <p className="num text-[11px] tracking-wide text-paper-500">
          {t(`${count} alat`, `${count} tools`)}
        </p>
      </div>
      <p className="mt-2.5 max-w-[62ch] text-[13px] leading-relaxed text-paper-600">
        {description}
      </p>

      {layout === "rows" ? (
        <div className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              meta={categoryLabel(tool.category, locale)}
              variant="row"
            />
          ))}
        </div>
      ) : (
        <div
          className={
            layout === "lead"
              ? "mt-4 grid gap-3 sm:grid-cols-3"
              : "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              meta={categoryLabel(tool.category, locale)}
              variant={layout === "lead" ? "lead" : "grid"}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const PDF_EDIT_IDS = new Set([
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "rotate-pdf",
  "delete-pages",
  "reorder-pages",
  "crop-pdf",
  "page-numbers",
  "watermark-pdf",
  "sign-pdf",
  "redact-pdf",
  "lock-pdf",
  "unlock-pdf",
  "flatten-pdf",
  "metadata-pdf",
  "compare-pdf",
]);

const PDF_CONVERT_IDS = new Set([
  "pdf-to-jpg",
  "pdf-to-png",
  "pdf-to-text",
  "pdf-to-word",
  "grayscale-pdf",
  "images-to-pdf",
  "text-to-pdf",
]);

type CategoryFilter = "all" | ToolCategory;

const CATEGORY_ORDER: CategoryFilter[] = [
  "all",
  "pdf",
  "office",
  "image",
  "document",
  "utility",
];

function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function HomePage() {
  const { locale, t } = useLocale();
  const tools = getTools(locale);
  const homeFaq = getHomeFaq(locale);
  const seo = getRouteSeo(locale).home;

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (
        event.key === "/" &&
        !typing &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (
        event.key === "Escape" &&
        document.activeElement === searchRef.current
      ) {
        setQuery("");
        searchRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const normalizedQuery = normalizeSearch(query.trim());
  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const categoryActive = category !== "all";
  const filtering = queryTokens.length > 0 || categoryActive;

  const filtered = useMemo(() => {
    return tools.filter((tool) => {
      if (categoryActive && tool.category !== category) return false;
      if (queryTokens.length === 0) return true;
      const haystack = normalizeSearch(
        [
          tool.name,
          tool.wordmark,
          tool.description,
          tool.detail,
          tool.h1,
        ].join(" "),
      );
      return queryTokens.every((token) => haystack.includes(token));
    });
  }, [category, categoryActive, queryTokens, tools]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: tools.length,
      pdf: 0,
      office: 0,
      image: 0,
      document: 0,
      utility: 0,
    };
    for (const tool of tools) counts[tool.category] += 1;
    return counts;
  }, [tools]);

  const featured = tools[0];
  const FeaturedIcon = featured.icon;
  const showFeatured = !filtering;
  const pdfEditTools = filtered.filter(
    (tool) => PDF_EDIT_IDS.has(tool.id) && (filtering || tool.id !== featured.id),
  );
  const pdfConvertTools = filtered.filter((tool) =>
    PDF_CONVERT_IDS.has(tool.id),
  );
  const officeTools = filtered.filter((tool) => tool.category === "office");
  const imageTools = filtered.filter((tool) => tool.category === "image");
  const documentTools = filtered.filter((tool) => tool.category === "document");
  const utilityTools = filtered.filter((tool) => tool.category === "utility");

  const railItems = [
    {
      id: "grup-pdf",
      mark: "A",
      label: "PDF",
      count: pdfEditTools.length + (showFeatured ? 1 : 0),
    },
    {
      id: "grup-konversi",
      mark: "B",
      label: t("Konversi PDF", "PDF conversion"),
      count: pdfConvertTools.length,
    },
    { id: "grup-office", mark: "C", label: "Office", count: officeTools.length },
    {
      id: "grup-gambar",
      mark: "D",
      label: t("Gambar", "Images"),
      count: imageTools.length,
    },
    {
      id: "grup-karier",
      mark: "E",
      label: t("Karier & dokumen", "Career & docs"),
      count: documentTools.length,
    },
    {
      id: "grup-utilitas",
      mark: "F",
      label: t("Utilitas", "Utilities"),
      count: utilityTools.length,
    },
  ].filter((item) => item.count > 0);

  const categoryLabels: Record<CategoryFilter, string> = {
    all: t("Semua", "All"),
    pdf: "PDF",
    office: "Office",
    image: t("Gambar", "Images"),
    document: t("Karier & dokumen", "Career & docs"),
    utility: t("Utilitas", "Utilities"),
  };

  function clearFilters() {
    setQuery("");
    setCategory("all");
  }

  const capabilities =
    locale === "en"
      ? [
          "Compress, merge, split, rotate, delete, and reorder PDF pages",
          "Crop margins, add page numbers, watermarks, and signatures",
          "Redact sensitive areas and flatten form fields",
          "Compare two PDF versions and manage PDF metadata",
          "Convert PDF pages to JPG or PNG, or PDF to grayscale",
          "Extract PDF text, convert PDF to Word (.docx), and turn text or TXT into a PDF",
          "Word to PDF, Word to text, extract pages from Word, and text to Word (.docx)",
          "PowerPoint (.pptx) to PDF, Excel (.xlsx) to PDF, CSV, or JSON, CSV to Excel or JSON, and JSON to CSV",
          "Images to PDF, compress, convert, rotate, resize, crop, strip photo metadata, read QR codes",
          "Twibbon maker with built-in frames or your own PNG frame, photo collage and photostrip layouts with themes and text, animated GIF maker from images, greeting and quote cards, and text or logo image watermarks",
          "Resume builder with tidy templates and PDF output",
          "Invoice maker with four layouts and PDF output",
          "Digital signature PNG from drawing, text, or a photo",
          "ID photos (2x3, 3x4, 4x6) and QR code generator",
          "Password, hash, JSON, Base64/URL/JWT utilities",
          "Clean text, compare two texts, and date, discount, and BMI calculators",
          "Word counter, case converter, and Lorem Ipsum generator",
          "Unit, percentage, timestamp, and color converters",
        ]
      : [
          "Kompres, gabung, pisah, putar, hapus, dan susun halaman PDF",
          "Pangkas margin, nomor halaman, watermark, dan tanda tangan",
          "Sensor area sensitif dan ratakan isian formulir",
          "Bandingkan dua versi PDF dan kelola metadata",
          "Ubah PDF jadi JPG atau PNG, atau jadikan hitam putih",
          "Ambil teks dari PDF, ubah PDF ke Word (.docx), dan ubah teks atau TXT jadi PDF",
          "Word ke PDF, Word ke teks, potong halaman Word, dan teks ke Word (.docx)",
          "PowerPoint (.pptx) ke PDF, Excel (.xlsx) ke PDF, CSV, atau JSON, CSV ke Excel atau JSON, dan JSON ke CSV",
          "Gambar ke PDF, kompres, konversi, putar, ubah ukuran, pangkas, hapus metadata, dan baca QR code",
          "Pembuat twibbon dengan bingkai bawaan atau PNG sendiri, kolase foto dan photostrip dengan tema serta teks, pembuat GIF beranimasi dari gambar, kartu ucapan dan kutipan, serta watermark teks atau logo pada gambar",
          "Pembuat CV dengan template rapi dan hasil PDF",
          "Pembuat invoice dengan empat tata letak dan hasil PDF",
          "Tanda tangan digital PNG dari coretan, teks, atau foto",
          "Pas foto 2x3, 3x4, 4x6 dan pembuat QR code",
          "Password, hash, JSON, dan Base64/URL/JWT",
          "Rapikan teks, bandingkan teks, dan kalkulator tanggal, diskon, serta BMI",
          "Hitung kata, ubah kapital, dan generator Lorem Ipsum",
          "Konversi satuan, persen, timestamp, dan warna",
        ];

  const notSupported =
    locale === "en"
      ? [
          "Pixel-exact Office document conversions.",
          "Convert legacy .doc, .ppt, or .xls files directly.",
          "Removing a PDF password without knowing the password.",
          "Cloud sync and cross-device file history.",
        ]
      : [
          "Konversi Office dengan layout yang tetap presisi.",
          "Mengubah file lama .doc, .ppt, atau .xls secara langsung.",
          "Menghapus password PDF tanpa mengetahui passwordnya.",
          "Sinkronisasi cloud dan riwayat lintas perangkat.",
        ];

  return (
    <>
      <Seo {...seo} schema={[websiteSchema(locale), faqSchema(homeFaq)]} />

      <section className="container-page pb-10 pt-8 sm:pt-12 md:pb-16 md:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-14">
          <div className="max-w-[640px]">
            <p className="rule-label max-w-[340px]">
              {t(
                "Alat dokumen untuk kerja harian",
                "Document tools for everyday work",
              )}
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.7rem,12vw,4.4rem)] leading-[0.96] tracking-[-0.02em] text-paper-900">
              {t("PDF, Office, gambar,", "PDFs, Office, images,")}{" "}
              <span className="block italic text-accent-700">
                {t("selesai tanpa ribet.", "done without friction.")}
              </span>
            </h1>

            <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-paper-700 md:mt-6 md:text-[17px]">
              {t(
                "Kompres, gabung, putar, dan ubah dokumen serta presentasi dalam satu tempat. Tanpa akun, dan hasilnya bisa langsung diunduh.",
                "Compress, merge, rotate, and convert documents and presentations in one place. No account needed, and results download right away.",
              )}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/kompres-pdf"
                className={`${BUTTON_BASE} bg-accent-solid text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-accent-solid-hover active:bg-accent-solid-active`}
              >
                {t("Mulai kompres PDF", "Start compressing PDF")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/#alat"
                className={`${BUTTON_BASE} border border-paper-500 bg-surface text-paper-900 hover:bg-paper-100 active:bg-paper-200`}
              >
                {t("Lihat semua alat", "Browse all tools")}
              </Link>
            </div>

            <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-paper-600">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-accent-600"
                aria-hidden="true"
              />
              {t(
                "Gratis, tanpa akun, dan tanpa cap di dokumen.",
                "Free, no account required, and no in-document stamp.",
              )}
            </p>
          </div>

          <figure className="relative mx-auto w-full max-w-[400px] lg:mx-0">
            <div
              aria-hidden="true"
              className="relative px-2 pb-8 pt-3 sm:px-3"
            >
              <div className="absolute inset-x-8 bottom-8 top-7 rotate-[2.5deg] rounded-card border border-paper-300 bg-paper-200/75" />
              <div className="absolute inset-x-5 bottom-10 top-4 rotate-[-1.5deg] rounded-card border border-paper-300 bg-paper-100" />

              <div className="relative rotate-[-0.6deg] rounded-card border border-paper-300 bg-surface p-4 shadow-card sm:p-5">
                <span className="absolute left-2 top-2 h-3 w-3 border-l border-t border-paper-400" />
                <span className="absolute right-2 top-2 h-3 w-3 border-r border-t border-paper-400" />
                <span className="absolute bottom-2 left-2 h-3 w-3 border-b border-l border-paper-400" />
                <span className="absolute bottom-2 right-2 h-3 w-3 border-b border-r border-paper-400" />

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-paper-900">
                      {t("Laporan.pdf", "Report.pdf")}
                    </p>
                    <p className="num mt-0.5 text-[10px] text-paper-500">
                      {t("PDF / 12 halaman", "PDF / 12 pages")}
                    </p>
                  </div>
                  <span className="num shrink-0 rounded-[4px] border border-paper-300 bg-paper-50 px-1.5 py-0.5 text-[10px] text-paper-700">
                    {formatBytes(SAMPLE_BEFORE)}
                  </span>
                </div>

                <div className="mt-4 border-t border-paper-200 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="num text-[10px] uppercase tracking-[0.08em] text-paper-500">
                      {t("Hasil kompres", "Compression result")}
                    </span>
                    <span className="num rounded-[4px] bg-accent-50 px-1.5 py-0.5 text-[10px] font-medium text-accent-700">
                      {t(
                        `${formatPercent(SAMPLE_REDUCTION)} lebih kecil`,
                        `${formatPercent(SAMPLE_REDUCTION)} smaller`,
                      )}
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[11px] text-paper-600">
                          {t("Sebelum", "Before")}
                        </span>
                        <span className="num text-[11px] text-paper-800">
                          {formatBytes(SAMPLE_BEFORE)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-paper-300" />
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[11px] text-paper-600">
                          {t("Sesudah", "After")}
                        </span>
                        <span className="num text-[11px] font-medium text-paper-900">
                          {formatBytes(SAMPLE_AFTER)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-paper-200">
                        <div
                          className="h-full rounded-full bg-accent-500"
                          style={{
                            width: `${Math.max(8, 100 - SAMPLE_REDUCTION)}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-paper-200 pt-3">
                  <span className="num text-[10px] text-paper-500">
                    {t("Target 500 KB", "Target 500 KB")}
                  </span>
                  <span className="num text-[10px] text-accent-700">
                    {t("Siap diunduh", "Ready to download")}
                  </span>
                </div>
              </div>

              <div className="absolute bottom-1 right-0 rotate-[-7deg] rounded-[4px] border-[3px] border-double border-accent-600/70 bg-surface/80 px-3 py-1.5 text-center text-accent-700">
                <p className="font-mono text-[8px] leading-[1.4] tracking-[0.16em]">
                  {t("HASIL BERSIH", "CLEAN OUTPUT")}
                </p>
                <p className="font-mono text-[8px] leading-[1.4] tracking-[0.16em]">
                  {t("TANPA CAP DI ISI", "NO STAMP IN CONTENT")}
                </p>
              </div>
            </div>

            <figcaption className="mt-2 text-center text-[11px] leading-relaxed text-paper-500 lg:text-left">
              {t(
                "Contoh hasil kompres. Bukan data pengguna dan bukan statistik.",
                "Sample compression preview. Not user data and not a usage claim.",
              )}
            </figcaption>
          </figure>
        </div>
      </section>

      <nav
        aria-label={t("Mulai cepat", "Quick start")}
        className="container-page pb-10 md:pb-14"
      >
        <div className="border-y border-paper-300 bg-paper-300">
          <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
            {QUICK_START.map((item, index) => (
              <Link
                key={item.route}
                to={item.route}
                className="group flex min-h-24 flex-col justify-start gap-3 bg-paper-50 p-4 transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="num text-[10px] tracking-[0.08em] text-paper-500">
                    0{index + 1}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-paper-400 transition-colors duration-150 group-hover:text-accent-700"
                    aria-hidden="true"
                  />
                </span>
                <span>
                  <span className="block text-sm font-medium text-paper-900 group-hover:text-accent-700">
                    {t(item.id, item.en)}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-paper-600">
                    {t(item.noteId, item.noteEn)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <section id="alat" className="container-page pt-10 md:pt-14">
        <div className="grid gap-4 border-b border-paper-300 pb-5 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)] lg:items-end lg:gap-10">
          <div>
            <p className="kicker">{t("01 / Katalog", "01 / Catalog")}</p>
            <h2 className="mt-2 font-display text-[34px] leading-none tracking-tight text-paper-900 md:text-[46px]">
              {t("Pilih alat.", "Pick a tool.")}
            </h2>
          </div>
          <p className="max-w-[380px] text-sm leading-relaxed text-paper-600">
            {t(
              `${tools.length} alat untuk dokumen, presentasi, gambar, dan utilitas. Semua alat gratis dan tidak memerlukan akun.`,
              `${tools.length} tools for documents, presentations, images, and utilities. Every tool is free and needs no account.`,
            )}
          </p>
        </div>

        <div className="mt-6 rounded-panel border border-paper-400 bg-surface p-4 md:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-500"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t(
                  "Cari alat: word, excel, kompres, tanda tangan...",
                  "Search tools: word, excel, compress, signature...",
                )}
                aria-label={t("Cari alat", "Search tools")}
                className="min-h-12 w-full rounded-control border border-paper-500 bg-surface pl-10 pr-20 text-sm text-paper-900 placeholder:text-paper-500 transition-colors duration-150 focus-visible:border-accent-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label={t("Hapus pencarian", "Clear search")}
                  className="absolute right-1.5 top-1/2 inline-flex h-11 min-w-11 -translate-y-1/2 items-center justify-center gap-1 rounded-[6px] px-2 text-paper-600 transition-colors duration-150 hover:bg-paper-100 hover:text-paper-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="num pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[4px] border border-paper-300 bg-paper-50 px-1.5 py-0.5 text-[10px] text-paper-500 sm:inline-block"
                >
                  /
                </kbd>
              )}
            </div>

            <div
              role="group"
              aria-label={t("Filter kategori", "Filter by category")}
              className="flex flex-wrap gap-2"
            >
              {CATEGORY_ORDER.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(item)}
                    className={[
                      "inline-flex min-h-11 items-center gap-2 rounded-control border px-3 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
                      active
                        ? "border-paper-900 bg-paper-900 font-medium text-paper-50"
                        : "border-paper-400 bg-surface text-paper-800 hover:border-accent-500 hover:text-accent-700",
                    ].join(" ")}
                  >
                    {categoryLabels[item]}
                    <span
                      className={[
                        "num text-[10px]",
                        active ? "text-paper-300" : "text-paper-500",
                      ].join(" ")}
                    >
                      {categoryCounts[item]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p
            className="mt-3 text-xs leading-relaxed text-paper-600"
            aria-live="polite"
          >
            {filtering ? (
              <>
                {t(
                  `${filtered.length} dari ${tools.length} alat cocok`,
                  `${filtered.length} of ${tools.length} tools match`,
                )}
                {normalizedQuery ? ` · “${query.trim()}”` : ""}
                {" · "}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex min-h-11 items-center rounded-control px-1 text-accent-700 underline decoration-paper-400 underline-offset-2 transition-colors duration-150 hover:text-accent-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                >
                  {t("Bersihkan filter", "Clear filters")}
                </button>
              </>
            ) : (
              t(
                `Tekan / untuk langsung mencari, atau pilih kategori. ${tools.length} alat siap dipakai.`,
                `Press / to jump to search, or pick a category. ${tools.length} tools ready to use.`,
              )
            )}
          </p>
        </div>

        {showFeatured ? (
          <Link
            to={featured.route}
            className="group mt-6 grid gap-6 rounded-panel border border-spot-line bg-spot p-5 text-spot-ink transition-colors duration-150 hover:border-spot-accent/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spot-accent sm:p-7 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12 lg:p-8"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="num text-[11px] tracking-wide text-spot-accent">
                  {t("Alat utama", "Primary tool")}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-spot-line bg-spot-raised text-spot-accent">
                  <FeaturedIcon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <h3 className="mt-6 font-display text-[38px] leading-none tracking-tight text-spot-ink md:text-[46px]">
                {featured.name}
              </h3>
              <p className="mt-3 max-w-[42ch] text-sm leading-relaxed text-spot-muted">
                {featured.detail}
              </p>

              <span className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-spot-accent">
                <span className="border-b border-spot-accent/50 pb-0.5">
                  {t("Buka alat", "Open tool")}
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="rounded-card border border-spot-line bg-spot-raised p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="num text-[10px] uppercase tracking-[0.08em] text-spot-muted">
                  {t("Contoh hasil", "Sample result")}
                </span>
                <span className="num text-[10px] text-spot-accent">
                  {formatBytes(SAMPLE_BEFORE)} → {formatBytes(SAMPLE_AFTER)}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-spot-line" />
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-spot-line/70">
                <div
                  className="h-full rounded-full bg-spot-accent"
                  style={{
                    width: `${Math.max(8, 100 - SAMPLE_REDUCTION)}%`,
                  }}
                />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-spot-muted">
                {t(
                  "Contoh hasil. Angka sebenarnya tergantung isi PDF dan target yang kamu pilih.",
                  "Sample result. Actual size depends on your PDF contents and chosen target.",
                )}
              </p>
            </div>
          </Link>
        ) : null}

        {filtering && filtered.length === 0 ? (
          <div className="mt-8 rounded-panel border border-dashed border-paper-400 bg-paper-50 px-5 py-10 text-center">
            <p className="font-display text-2xl tracking-tight text-paper-900">
              {t("Belum ada alat yang cocok.", "No matching tools yet.")}
            </p>
            <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-paper-600">
              {t(
                "Coba kata lain seperti word, excel, pdf, atau gambar, atau bersihkan filter untuk melihat semua alat.",
                "Try another word such as word, excel, pdf, or image, or clear the filters to see every tool.",
              )}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-accent-solid px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-solid-hover active:bg-accent-solid-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
            >
              {t("Bersihkan filter", "Clear filters")}
            </button>
          </div>
        ) : (
          <div
            className={
              filtering
                ? "mt-10"
                : "mt-10 lg:grid lg:grid-cols-[176px_minmax(0,1fr)] lg:items-start lg:gap-10"
            }
          >
            {!filtering ? (
              <aside
                aria-label={t("Indeks katalog", "Catalog index")}
                className="hidden lg:block"
              >
                <div className="sticky top-24">
                  <p className="kicker">{t("Indeks", "Index")}</p>
                  <nav
                    aria-label={t("Lompat ke kategori", "Jump to a category")}
                    className="mt-3 border-t border-paper-300"
                  >
                    {railItems.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className="group flex min-h-11 items-center gap-2 border-b border-paper-200 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                      >
                        <span className="num w-4 shrink-0 text-[10px] text-paper-500">
                          {item.mark}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-paper-800 group-hover:text-accent-700">
                          {item.label}
                        </span>
                        <span className="num text-[10px] text-paper-500">
                          {item.count}
                        </span>
                      </a>
                    ))}
                  </nav>
                  <p className="num mt-3 text-[10px] leading-relaxed text-paper-500">
                    {t(
                      `${tools.length} alat, tanpa akun`,
                      `${tools.length} tools, no account`,
                    )}
                  </p>
                </div>
              </aside>
            ) : null}

            <div
              className={
                filtering
                  ? "space-y-10 md:space-y-12"
                  : "space-y-12 md:space-y-14"
              }
            >
              {!filtering || pdfEditTools.length > 0 ? (
                <ToolGroup
                  id="grup-pdf"
                  index="A"
                  title="PDF"
                  count={pdfEditTools.length + (showFeatured ? 1 : 0)}
                  description={t(
                    "Dari mengecilkan berkas lamaran sampai merapikan halaman hasil scan.",
                    "From shrinking application packets to tidying scanned pages.",
                  )}
                  tools={pdfEditTools}
                  subtitle={t("Ubah dan sunting", "Edit and organize")}
                />
              ) : null}
              {!filtering || pdfConvertTools.length > 0 ? (
                <ToolGroup
                  id="grup-konversi"
                  index="B"
                  title={t("Konversi PDF", "PDF conversion")}
                  count={pdfConvertTools.length}
                  description={t(
                    "Ubah isi PDF ke format lain, atau sebaliknya.",
                    "Move PDF content into other formats, or back again.",
                  )}
                  tools={pdfConvertTools}
                  layout="rows"
                />
              ) : null}
              {!filtering || officeTools.length > 0 ? (
                <ToolGroup
                  id="grup-office"
                  index="C"
                  title="Office"
                  count={officeTools.length}
                  description={t(
                    "Word, PowerPoint, Excel, dan CSV. Ubah dokumen kerja tanpa perlu memasang aplikasi Office.",
                    "Word, PowerPoint, Excel, and CSV. Convert work documents without installing Office.",
                  )}
                  tools={officeTools}
                />
              ) : null}
              {!filtering || imageTools.length > 0 ? (
                <ToolGroup
                  id="grup-gambar"
                  index="D"
                  title={t("Gambar", "Images")}
                  count={imageTools.length}
                  description={t(
                    "Untuk foto formulir, katalog, dan kebutuhan cetak.",
                    "For form photos, catalogs, and print-ready files.",
                  )}
                  tools={imageTools}
                />
              ) : null}
              {!filtering || documentTools.length > 0 ? (
                <ToolGroup
                  id="grup-karier"
                  index="E"
                  title={t("Karier & dokumen", "Career & documents")}
                  count={documentTools.length}
                  description={t(
                    "Susun CV, faktur, dan tanda tangan digital tanpa mengatur tata letak dari nol.",
                    "Build a resume, invoice, and digital signature without laying anything out from scratch.",
                  )}
                  tools={documentTools}
                  layout="lead"
                />
              ) : null}
              {!filtering || utilityTools.length > 0 ? (
                <ToolGroup
                  id="grup-utilitas"
                  index="F"
                  title={t("Utilitas", "Utilities")}
                  count={utilityTools.length}
                  description={t(
                    "Alat serba guna untuk teks, angka, kode, dan konversi.",
                    "General-purpose tools for text, numbers, code, and conversions.",
                  )}
                  tools={utilityTools}
                  layout="rows"
                />
              ) : null}
            </div>
          </div>
        )}
      </section>

      <section className="mt-14 border-y border-paper-200 bg-paper-100 md:mt-20">
        <div className="container-page grid gap-8 py-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:py-16">
          <div>
            <p className="kicker">{t("02 / Batas", "02 / Limits")}</p>
            <h2 className="mt-2 font-display text-[34px] leading-none tracking-tight text-paper-900 md:text-[42px]">
              {t("Batas yang jelas.", "Clear limits.")}
            </h2>
            <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-paper-700">
              {t(
                "Fitur yang membutuhkan mesin konversi berat belum masuk. Daftar di bawah menunjukkan apa yang sudah bisa dipakai dan apa yang belum.",
                "Features that need heavy conversion engines are not included. The list below shows what works now and what does not.",
              )}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 sm:gap-6">
            <div>
              <h3 className="border-b border-paper-300 pb-2 text-sm font-medium text-paper-900">
                {t("Sudah tersedia", "Available now")}
              </h3>
              <ul className="mt-3 space-y-2">
                {capabilities.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Check
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-600"
                      aria-hidden="true"
                    />
                    <span className="text-[13px] leading-relaxed text-paper-700">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="border-b border-paper-300 pb-2 text-sm font-medium text-paper-900">
                {t("Belum didukung", "Not supported")}
              </h3>
              <ul className="mt-3 space-y-2">
                {notSupported.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Minus
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-paper-500"
                      aria-hidden="true"
                    />
                    <span className="text-[13px] leading-relaxed text-paper-600">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-paper-600">
                {t(
                  "PDF terkunci perlu dibuka di aplikasi lain sebelum diproses di Utilo.",
                  "Locked PDFs must be unlocked in another app before processing in Utilo.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="tanya" className="container-page py-14 md:py-20">
        <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <p className="kicker">{t("03 / Tanya", "03 / FAQ")}</p>
            <p className="mt-3 font-display text-[30px] leading-[1.05] tracking-tight text-paper-900 md:text-[36px]">
              {t(
                "Jawaban singkat soal cara kerja dan batasnya.",
                "Short answers about how it works and where it stops.",
              )}
            </p>
            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-paper-600">
              {t(
                "Jika masih ada yang mengganjal, coba satu alat dengan file kecil.",
                "If anything feels unclear, test a tool with a small file.",
              )}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              <Link
                to="/kompres-pdf"
                className="link-quiet inline-flex min-h-11 items-center text-sm"
              >
                {t("Mulai dengan Kompres PDF", "Start with Compress PDF")}
              </Link>
              <Link
                to="/tentang"
                className="link-quiet inline-flex min-h-11 items-center text-sm"
              >
                {t("Pelajari Utilo", "About Utilo")}
              </Link>
            </div>
          </div>

          <Faq
            items={homeFaq}
            title={t(
              "Pertanyaan yang sering muncul",
              "Frequently asked questions",
            )}
          />
        </div>
      </section>
    </>
  );
}
