import { Suspense, lazy, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { PageShell } from "./components/layout/PageShell";
import { LocaleProvider, useLocale } from "./contexts/LocaleContext";
import { ThemeProvider } from "./contexts/ThemeContext";

const HomePage = lazy(async () => ({
  default: (await import("./features/home/HomePage")).HomePage,
}));
const CompressPdfPage = lazy(async () => ({
  default: (await import("./features/compress-pdf/CompressPdfPage")).CompressPdfPage,
}));
const MergePdfPage = lazy(async () => ({
  default: (await import("./features/merge-pdf/MergePdfPage")).MergePdfPage,
}));
const SplitPdfPage = lazy(async () => ({
  default: (await import("./features/split-pdf/SplitPdfPage")).SplitPdfPage,
}));
const ImagesToPdfPage = lazy(async () => ({
  default: (await import("./features/images-to-pdf/ImagesToPdfPage")).ImagesToPdfPage,
}));
const PdfToJpgPage = lazy(async () => ({
  default: (await import("./features/pdf-to-jpg/PdfToJpgPage")).PdfToJpgPage,
}));
const PdfToPngPage = lazy(async () => ({
  default: (await import("./features/pdf-to-image/PdfToImagePage")).PdfToPngPage,
}));
const RotatePdfPage = lazy(async () => ({
  default: (await import("./features/rotate-pdf/RotatePdfPage")).RotatePdfPage,
}));
const DeletePagesPage = lazy(async () => ({
  default: (await import("./features/delete-pages/DeletePagesPage")).DeletePagesPage,
}));
const ReorderPagesPage = lazy(async () => ({
  default: (await import("./features/reorder-pages/ReorderPagesPage")).ReorderPagesPage,
}));
const CropPdfPage = lazy(async () => ({
  default: (await import("./features/crop-pdf/CropPdfPage")).CropPdfPage,
}));
const SignPdfPage = lazy(async () => ({
  default: (await import("./features/sign-pdf/SignPdfPage")).SignPdfPage,
}));
const RedactPdfPage = lazy(async () => ({
  default: (await import("./features/redact-pdf/RedactPdfPage")).RedactPdfPage,
}));
const CropImagePage = lazy(async () => ({
  default: (await import("./features/crop-image/CropImagePage")).CropImagePage,
}));
const ComparePdfPage = lazy(async () => ({
  default: (await import("./features/compare-pdf/ComparePdfPage")).ComparePdfPage,
}));
const FlattenPdfPage = lazy(async () => ({
  default: (await import("./features/flatten-pdf/FlattenPdfPage")).FlattenPdfPage,
}));
const GrayscalePdfPage = lazy(async () => ({
  default: (await import("./features/grayscale-pdf/GrayscalePdfPage")).GrayscalePdfPage,
}));
const MetadataPdfPage = lazy(async () => ({
  default: (await import("./features/metadata-pdf/MetadataPdfPage")).MetadataPdfPage,
}));
const TextToPdfPage = lazy(async () => ({
  default: (await import("./features/text-to-pdf/TextToPdfPage")).TextToPdfPage,
}));
const PageNumbersPage = lazy(async () => ({
  default: (await import("./features/page-numbers/PageNumbersPage")).PageNumbersPage,
}));
const WatermarkPdfPage = lazy(async () => ({
  default: (await import("./features/watermark-pdf/WatermarkPdfPage")).WatermarkPdfPage,
}));
const PdfToTextPage = lazy(async () => ({
  default: (await import("./features/pdf-to-text/PdfToTextPage")).PdfToTextPage,
}));
const ConvertImagePage = lazy(async () => ({
  default: (await import("./features/convert-image/ConvertImagePage")).ConvertImagePage,
}));
const ResizeImagePage = lazy(async () => ({
  default: (await import("./features/resize-image/ResizeImagePage")).ResizeImagePage,
}));
const RotateImagePage = lazy(async () => ({
  default: (await import("./features/rotate-image/RotateImagePage")).RotateImagePage,
}));
const QrCodePage = lazy(async () => ({
  default: (await import("./features/qr-code/QrCodePage")).QrCodePage,
}));
const PasPhotoPage = lazy(async () => ({
  default: (await import("./features/pas-photo/PasPhotoPage")).PasPhotoPage,
}));
const PdfToWordPage = lazy(async () => ({
  default: (await import("./features/pdf-to-word/PdfToWordPage")).PdfToWordPage,
}));
const LockPdfPage = lazy(async () => ({
  default: (await import("./features/lock-pdf/LockPdfPage")).LockPdfPage,
}));
const CompressImagePage = lazy(async () => ({
  default: (await import("./features/compress-image/CompressImagePage")).CompressImagePage,
}));
const PasswordGeneratorPage = lazy(async () => ({
  default: (await import("./features/password-generator/PasswordGeneratorPage")).PasswordGeneratorPage,
}));
const JsonFormatterPage = lazy(async () => ({
  default: (await import("./features/json-formatter/JsonFormatterPage")).JsonFormatterPage,
}));
const Base64UrlPage = lazy(async () => ({
  default: (await import("./features/base64-url/Base64UrlPage")).Base64UrlPage,
}));
const HashGeneratorPage = lazy(async () => ({
  default: (await import("./features/hash-generator/HashGeneratorPage")).HashGeneratorPage,
}));
const WordCounterPage = lazy(async () => ({
  default: (await import("./features/word-counter/WordCounterPage")).WordCounterPage,
}));
const CaseConverterPage = lazy(async () => ({
  default: (await import("./features/case-converter/CaseConverterPage")).CaseConverterPage,
}));
const TimestampConverterPage = lazy(async () => ({
  default: (await import("./features/timestamp-converter/TimestampConverterPage")).TimestampConverterPage,
}));
const ColorConverterPage = lazy(async () => ({
  default: (await import("./features/color-converter/ColorConverterPage")).ColorConverterPage,
}));
const UnitConverterPage = lazy(async () => ({
  default: (await import("./features/unit-converter/UnitConverterPage")).UnitConverterPage,
}));
const PercentCalcPage = lazy(async () => ({
  default: (await import("./features/percent-calc/PercentCalcPage")).PercentCalcPage,
}));
const LoremIpsumPage = lazy(async () => ({
  default: (await import("./features/lorem-ipsum/LoremIpsumPage")).LoremIpsumPage,
}));
const TableToCsvPage = lazy(async () => ({
  default: (await import("./features/table-to-csv/TableToCsvPage")).TableToCsvPage,
}));
const SignatureMakerPage = lazy(async () => ({
  default: (await import("./features/signature-maker/SignatureMakerPage")).SignatureMakerPage,
}));
const CvBuilderPage = lazy(async () => ({
  default: (await import("./features/cv-builder/CvBuilderPage")).CvBuilderPage,
}));
const UnlockPdfPage = lazy(async () => ({
  default: (await import("./features/unlock-pdf/UnlockPdfPage")).UnlockPdfPage,
}));
const InvoicePage = lazy(async () => ({
  default: (await import("./features/invoice/InvoicePage")).InvoicePage,
}));
const WordToPdfPage = lazy(async () => ({
  default: (await import("./features/office/WordToPdfPage")).WordToPdfPage,
}));
const WordToTextPage = lazy(async () => ({
  default: (await import("./features/office/WordToTextPage")).WordToTextPage,
}));
const WordExtractPage = lazy(async () => ({
  default: (await import("./features/office/WordExtractPage")).WordExtractPage,
}));
const PptxToPdfPage = lazy(async () => ({
  default: (await import("./features/office/PptxToPdfPage")).PptxToPdfPage,
}));
const XlsxToCsvPage = lazy(async () => ({
  default: (await import("./features/office/XlsxToCsvPage")).XlsxToCsvPage,
}));
const CsvToXlsxPage = lazy(async () => ({
  default: (await import("./features/office/CsvToXlsxPage")).CsvToXlsxPage,
}));
const TextToWordPage = lazy(async () => ({
  default: (await import("./features/office/TextToWordPage")).TextToWordPage,
}));
const CsvToJsonPage = lazy(async () => ({
  default: (await import("./features/office/CsvToJsonPage")).CsvToJsonPage,
}));
const XlsxToPdfPage = lazy(async () => ({
  default: (await import("./features/office/XlsxToPdfPage")).XlsxToPdfPage,
}));
const XlsxToJsonPage = lazy(async () => ({
  default: (await import("./features/office/XlsxToJsonPage")).XlsxToJsonPage,
}));
const JsonToCsvPage = lazy(async () => ({
  default: (await import("./features/office/JsonToCsvPage")).JsonToCsvPage,
}));
const CleanTextPage = lazy(async () => ({
  default: (await import("./features/clean-text/CleanTextPage")).CleanTextPage,
}));
const CompareTextPage = lazy(async () => ({
  default: (await import("./features/compare-text/CompareTextPage")).CompareTextPage,
}));
const RemovePhotoMetadataPage = lazy(async () => ({
  default: (await import("./features/remove-photo-metadata/RemovePhotoMetadataPage"))
    .RemovePhotoMetadataPage,
}));
const ScanQrPage = lazy(async () => ({
  default: (await import("./features/scan-qr/ScanQrPage")).ScanQrPage,
}));
const DateCalculatorPage = lazy(async () => ({
  default: (await import("./features/date-calculator/DateCalculatorPage")).DateCalculatorPage,
}));
const DiscountCalculatorPage = lazy(async () => ({
  default: (await import("./features/discount-calculator/DiscountCalculatorPage"))
    .DiscountCalculatorPage,
}));
const BmiCalculatorPage = lazy(async () => ({
  default: (await import("./features/bmi-calculator/BmiCalculatorPage")).BmiCalculatorPage,
}));
const TwibbonPage = lazy(async () => ({
  default: (await import("./features/twibbon/TwibbonPage")).TwibbonPage,
}));
const PhotoCollagePage = lazy(async () => ({
  default: (await import("./features/photo-collage/PhotoCollagePage")).PhotoCollagePage,
}));
const ImageToGifPage = lazy(async () => ({
  default: (await import("./features/image-to-gif/ImageToGifPage")).ImageToGifPage,
}));
const GreetingCardPage = lazy(async () => ({
  default: (await import("./features/greeting-card/GreetingCardPage")).GreetingCardPage,
}));
const ImageWatermarkPage = lazy(async () => ({
  default: (await import("./features/image-watermark/ImageWatermarkPage")).ImageWatermarkPage,
}));
const PrivacyPage = lazy(async () => ({
  default: (await import("./features/legal/PrivacyPage")).PrivacyPage,
}));
const TermsPage = lazy(async () => ({
  default: (await import("./features/legal/TermsPage")).TermsPage,
}));
const AboutPage = lazy(async () => ({
  default: (await import("./features/legal/AboutPage")).AboutPage,
}));
const NotFoundPage = lazy(async () => ({
  default: (await import("./features/legal/NotFoundPage")).NotFoundPage,
}));

function RouteFallback() {
  const { t } = useLocale();
  return (
    <div className="container-page py-20" role="status" aria-live="polite">
      <p className="kicker">{t("Memuat halaman", "Loading page")}</p>
      <div className="mt-3 h-1 w-40 overflow-hidden rounded-full bg-paper-200">
        <div className="h-full w-1/3 rounded-full bg-accent-500" />
      </div>
    </div>
  );
}

function RouteEffects() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const lastLocation = useRef(`${location.pathname}${location.hash}`);

  useEffect(() => {
    const current = `${location.pathname}${location.hash}`;
    if (lastLocation.current === current) return;
    lastLocation.current = current;

    if (navigationType === "POP") return;

    window.scrollTo(0, 0);

    let frame = 0;
    let tries = 0;
    const hash = location.hash.replace(/^#/, "");

    function settle() {
      if (hash) {
        const target = document.getElementById(hash);
        if (target) {
          target.scrollIntoView({ block: "start" });
        } else if (tries < 90) {
          tries += 1;
          frame = requestAnimationFrame(settle);
        }
        return;
      }

      const heading = document.querySelector<HTMLElement>("main h1");
      if (!heading) {
        if (tries < 90) {
          tries += 1;
          frame = requestAnimationFrame(settle);
        }
        return;
      }

      if (!heading.hasAttribute("tabindex")) {
        heading.setAttribute("tabindex", "-1");
      }
      heading.focus({ preventScroll: true });

      const announcer = document.getElementById("route-announcer");
      if (announcer) announcer.textContent = document.title;
    }

    frame = requestAnimationFrame(settle);

    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash, navigationType]);

  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <BrowserRouter>
          <PageShell>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
            <Route path="/kompres-pdf" element={<CompressPdfPage />} />
            <Route path="/gabung-pdf" element={<MergePdfPage />} />
            <Route path="/pisah-pdf" element={<SplitPdfPage />} />
            <Route path="/putar-pdf" element={<RotatePdfPage />} />
            <Route path="/hapus-halaman-pdf" element={<DeletePagesPage />} />
            <Route path="/susun-halaman-pdf" element={<ReorderPagesPage />} />
            <Route path="/pangkas-pdf" element={<CropPdfPage />} />
            <Route path="/tanda-tangan-pdf" element={<SignPdfPage />} />
            <Route path="/sensor-pdf" element={<RedactPdfPage />} />
            <Route path="/pangkas-gambar" element={<CropImagePage />} />
            <Route path="/nomor-halaman-pdf" element={<PageNumbersPage />} />
            <Route path="/watermark-pdf" element={<WatermarkPdfPage />} />
            <Route path="/pdf-ke-teks" element={<PdfToTextPage />} />
            <Route path="/gambar-ke-pdf" element={<ImagesToPdfPage />} />
            <Route path="/pdf-ke-jpg" element={<PdfToJpgPage />} />
            <Route path="/pdf-ke-png" element={<PdfToPngPage />} />
            <Route path="/kompres-gambar" element={<CompressImagePage />} />
            <Route path="/konversi-gambar" element={<ConvertImagePage />} />
            <Route path="/ubah-ukuran-gambar" element={<ResizeImagePage />} />
            <Route path="/putar-gambar" element={<RotateImagePage />} />
            <Route path="/qr-code" element={<QrCodePage />} />
            <Route path="/pas-foto" element={<PasPhotoPage />} />
            <Route path="/pdf-ke-word" element={<PdfToWordPage />} />
            <Route path="/kunci-pdf" element={<LockPdfPage />} />
            <Route path="/bandingkan-pdf" element={<ComparePdfPage />} />
            <Route path="/ratakan-pdf" element={<FlattenPdfPage />} />
            <Route path="/pdf-hitam-putih" element={<GrayscalePdfPage />} />
            <Route path="/metadata-pdf" element={<MetadataPdfPage />} />
            <Route path="/teks-ke-pdf" element={<TextToPdfPage />} />
            <Route path="/generator-password" element={<PasswordGeneratorPage />} />
            <Route path="/format-json" element={<JsonFormatterPage />} />
            <Route path="/base64-url" element={<Base64UrlPage />} />
            <Route path="/generator-hash" element={<HashGeneratorPage />} />
            <Route path="/hitung-kata" element={<WordCounterPage />} />
            <Route path="/ubah-kapital" element={<CaseConverterPage />} />
            <Route path="/timestamp" element={<TimestampConverterPage />} />
            <Route path="/konversi-warna" element={<ColorConverterPage />} />
            <Route path="/konversi-satuan" element={<UnitConverterPage />} />
            <Route path="/persen" element={<PercentCalcPage />} />
            <Route path="/lorem-ipsum" element={<LoremIpsumPage />} />
            <Route path="/tabel-ke-csv" element={<TableToCsvPage />} />
            <Route path="/tanda-tangan" element={<SignatureMakerPage />} />
            <Route path="/buat-cv" element={<CvBuilderPage />} />
            <Route path="/buat-invoice" element={<InvoicePage />} />
            <Route path="/buka-pdf" element={<UnlockPdfPage />} />
            <Route path="/word-ke-pdf" element={<WordToPdfPage />} />
            <Route path="/word-ke-teks" element={<WordToTextPage />} />
            <Route path="/potong-word" element={<WordExtractPage />} />
            <Route path="/ppt-ke-pdf" element={<PptxToPdfPage />} />
            <Route path="/excel-ke-csv" element={<XlsxToCsvPage />} />
            <Route path="/csv-ke-excel" element={<CsvToXlsxPage />} />
            <Route path="/teks-ke-word" element={<TextToWordPage />} />
            <Route path="/csv-ke-json" element={<CsvToJsonPage />} />
            <Route path="/excel-ke-pdf" element={<XlsxToPdfPage />} />
            <Route path="/excel-ke-json" element={<XlsxToJsonPage />} />
            <Route path="/json-ke-csv" element={<JsonToCsvPage />} />
            <Route path="/rapikan-teks" element={<CleanTextPage />} />
            <Route path="/bandingkan-teks" element={<CompareTextPage />} />
            <Route path="/hapus-metadata-foto" element={<RemovePhotoMetadataPage />} />
            <Route path="/scan-qr" element={<ScanQrPage />} />
            <Route path="/kalkulator-tanggal" element={<DateCalculatorPage />} />
            <Route path="/kalkulator-diskon" element={<DiscountCalculatorPage />} />
            <Route path="/kalkulator-bmi" element={<BmiCalculatorPage />} />
            <Route path="/pembuat-twibbon" element={<TwibbonPage />} />
            <Route path="/kolase-foto" element={<PhotoCollagePage />} />
            <Route path="/gambar-ke-gif" element={<ImageToGifPage />} />
            <Route path="/kartu-ucapan" element={<GreetingCardPage />} />
            <Route path="/watermark-gambar" element={<ImageWatermarkPage />} />
            <Route path="/privasi" element={<PrivacyPage />} />
            <Route path="/syarat" element={<TermsPage />} />
            <Route path="/tentang" element={<AboutPage />} />
            <Route path="/404" element={<NotFoundPage />} />

            <Route
              path="/foto-ke-pdf"
              element={<Navigate to="/gambar-ke-pdf" replace />}
            />
            <Route
              path="/image-to-pdf"
              element={<Navigate to="/gambar-ke-pdf" replace />}
            />
            <Route
              path="/pdf-to-jpg"
              element={<Navigate to="/pdf-ke-jpg" replace />}
            />
            <Route
              path="/pdf-to-png"
              element={<Navigate to="/pdf-ke-png" replace />}
            />
            <Route
              path="/compress-pdf"
              element={<Navigate to="/kompres-pdf" replace />}
            />
            <Route
              path="/merge-pdf"
              element={<Navigate to="/gabung-pdf" replace />}
            />
            <Route
              path="/split-pdf"
              element={<Navigate to="/pisah-pdf" replace />}
            />
            <Route
              path="/image-compress"
              element={<Navigate to="/kompres-gambar" replace />}
            />
            <Route
              path="/rotate-pdf"
              element={<Navigate to="/putar-pdf" replace />}
            />
            <Route
              path="/delete-pages"
              element={<Navigate to="/hapus-halaman-pdf" replace />}
            />
            <Route
              path="/page-numbers"
              element={<Navigate to="/nomor-halaman-pdf" replace />}
            />
            <Route
              path="/watermark"
              element={<Navigate to="/watermark-pdf" replace />}
            />
            <Route
              path="/pdf-to-text"
              element={<Navigate to="/pdf-ke-teks" replace />}
            />
            <Route
              path="/convert-image"
              element={<Navigate to="/konversi-gambar" replace />}
            />
            <Route
              path="/resize-image"
              element={<Navigate to="/ubah-ukuran-gambar" replace />}
            />
            <Route
              path="/pasfoto"
              element={<Navigate to="/pas-foto" replace />}
            />
            <Route
              path="/reorder-pages"
              element={<Navigate to="/susun-halaman-pdf" replace />}
            />
            <Route
              path="/crop-pdf"
              element={<Navigate to="/pangkas-pdf" replace />}
            />
            <Route
              path="/sign-pdf"
              element={<Navigate to="/tanda-tangan-pdf" replace />}
            />
            <Route
              path="/signature"
              element={<Navigate to="/tanda-tangan-pdf" replace />}
            />
            <Route
              path="/redact"
              element={<Navigate to="/sensor-pdf" replace />}
            />
            <Route
              path="/redact-pdf"
              element={<Navigate to="/sensor-pdf" replace />}
            />
            <Route
              path="/crop-image"
              element={<Navigate to="/pangkas-gambar" replace />}
            />
            <Route
              path="/rotate-image"
              element={<Navigate to="/putar-gambar" replace />}
            />
            <Route
              path="/qr"
              element={<Navigate to="/qr-code" replace />}
            />
            <Route
              path="/qr-generator"
              element={<Navigate to="/qr-code" replace />}
            />
            <Route
              path="/compare-pdf"
              element={<Navigate to="/bandingkan-pdf" replace />}
            />
            <Route
              path="/flatten-pdf"
              element={<Navigate to="/ratakan-pdf" replace />}
            />
            <Route
              path="/grayscale-pdf"
              element={<Navigate to="/pdf-hitam-putih" replace />}
            />
            <Route
              path="/pdf-grayscale"
              element={<Navigate to="/pdf-hitam-putih" replace />}
            />
            <Route
              path="/pdf-metadata"
              element={<Navigate to="/metadata-pdf" replace />}
            />
            <Route
              path="/text-to-pdf"
              element={<Navigate to="/teks-ke-pdf" replace />}
            />
            <Route
              path="/txt-to-pdf"
              element={<Navigate to="/teks-ke-pdf" replace />}
            />
            <Route
              path="/cv"
              element={<Navigate to="/buat-cv" replace />}
            />
            <Route
              path="/resume"
              element={<Navigate to="/buat-cv" replace />}
            />
            <Route
              path="/buat-resume"
              element={<Navigate to="/buat-cv" replace />}
            />
            <Route
              path="/invoice"
              element={<Navigate to="/buat-invoice" replace />}
            />
            <Route
              path="/buat-faktur"
              element={<Navigate to="/buat-invoice" replace />}
            />
            <Route
              path="/table-to-csv"
              element={<Navigate to="/tabel-ke-csv" replace />}
            />
            <Route
              path="/pdf-to-word"
              element={<Navigate to="/pdf-ke-word" replace />}
            />
            <Route
              path="/lock-pdf"
              element={<Navigate to="/kunci-pdf" replace />}
            />
            <Route
              path="/unlock-pdf"
              element={<Navigate to="/buka-pdf" replace />}
            />
            <Route
              path="/word-to-pdf"
              element={<Navigate to="/word-ke-pdf" replace />}
            />
            <Route
              path="/word-to-text"
              element={<Navigate to="/word-ke-teks" replace />}
            />
            <Route
              path="/extract-word-pages"
              element={<Navigate to="/potong-word" replace />}
            />
            <Route
              path="/ppt-to-pdf"
              element={<Navigate to="/ppt-ke-pdf" replace />}
            />
            <Route
              path="/pptx-to-pdf"
              element={<Navigate to="/ppt-ke-pdf" replace />}
            />
            <Route
              path="/powerpoint-to-pdf"
              element={<Navigate to="/ppt-ke-pdf" replace />}
            />
            <Route
              path="/excel-to-csv"
              element={<Navigate to="/excel-ke-csv" replace />}
            />
            <Route
              path="/csv-to-excel"
              element={<Navigate to="/csv-ke-excel" replace />}
            />
            <Route
              path="/text-to-word"
              element={<Navigate to="/teks-ke-word" replace />}
            />
            <Route
              path="/txt-to-word"
              element={<Navigate to="/teks-ke-word" replace />}
            />
            <Route
              path="/csv-to-json"
              element={<Navigate to="/csv-ke-json" replace />}
            />
            <Route
              path="/xlsx-to-pdf"
              element={<Navigate to="/excel-ke-pdf" replace />}
            />
            <Route
              path="/excel-to-pdf"
              element={<Navigate to="/excel-ke-pdf" replace />}
            />
            <Route
              path="/xlsx-to-json"
              element={<Navigate to="/excel-ke-json" replace />}
            />
            <Route
              path="/excel-to-json"
              element={<Navigate to="/excel-ke-json" replace />}
            />
            <Route
              path="/json-to-csv"
              element={<Navigate to="/json-ke-csv" replace />}
            />
            <Route
              path="/clean-text"
              element={<Navigate to="/rapikan-teks" replace />}
            />
            <Route
              path="/text-cleaner"
              element={<Navigate to="/rapikan-teks" replace />}
            />
            <Route
              path="/rapikan-text"
              element={<Navigate to="/rapikan-teks" replace />}
            />
            <Route
              path="/compare-text"
              element={<Navigate to="/bandingkan-teks" replace />}
            />
            <Route
              path="/text-compare"
              element={<Navigate to="/bandingkan-teks" replace />}
            />
            <Route
              path="/diff-teks"
              element={<Navigate to="/bandingkan-teks" replace />}
            />
            <Route
              path="/remove-photo-metadata"
              element={<Navigate to="/hapus-metadata-foto" replace />}
            />
            <Route
              path="/hapus-exif"
              element={<Navigate to="/hapus-metadata-foto" replace />}
            />
            <Route
              path="/remove-exif"
              element={<Navigate to="/hapus-metadata-foto" replace />}
            />
            <Route
              path="/pembaca-qr"
              element={<Navigate to="/scan-qr" replace />}
            />
            <Route
              path="/qr-reader"
              element={<Navigate to="/scan-qr" replace />}
            />
            <Route
              path="/qr-scanner"
              element={<Navigate to="/scan-qr" replace />}
            />
            <Route
              path="/date-calculator"
              element={<Navigate to="/kalkulator-tanggal" replace />}
            />
            <Route
              path="/hitung-umur"
              element={<Navigate to="/kalkulator-tanggal" replace />}
            />
            <Route
              path="/kalkulator-umur"
              element={<Navigate to="/kalkulator-tanggal" replace />}
            />
            <Route
              path="/discount-calculator"
              element={<Navigate to="/kalkulator-diskon" replace />}
            />
            <Route
              path="/bmi-calculator"
              element={<Navigate to="/kalkulator-bmi" replace />}
            />
            <Route
              path="/twibbon"
              element={<Navigate to="/pembuat-twibbon" replace />}
            />
            <Route
              path="/twibbon-maker"
              element={<Navigate to="/pembuat-twibbon" replace />}
            />
            <Route
              path="/photo-collage"
              element={<Navigate to="/kolase-foto" replace />}
            />
            <Route
              path="/collage"
              element={<Navigate to="/kolase-foto" replace />}
            />
            <Route
              path="/photostrip"
              element={<Navigate to="/kolase-foto" replace />}
            />
            <Route
              path="/strip-foto"
              element={<Navigate to="/kolase-foto" replace />}
            />
            <Route
              path="/kolase"
              element={<Navigate to="/kolase-foto" replace />}
            />
            <Route
              path="/image-to-gif"
              element={<Navigate to="/gambar-ke-gif" replace />}
            />
            <Route
              path="/gif-maker"
              element={<Navigate to="/gambar-ke-gif" replace />}
            />
            <Route
              path="/buat-gif"
              element={<Navigate to="/gambar-ke-gif" replace />}
            />
            <Route
              path="/pembuat-gif"
              element={<Navigate to="/gambar-ke-gif" replace />}
            />
            <Route
              path="/images-to-gif"
              element={<Navigate to="/gambar-ke-gif" replace />}
            />
            <Route
              path="/greeting-card"
              element={<Navigate to="/kartu-ucapan" replace />}
            />
            <Route
              path="/quote-card"
              element={<Navigate to="/kartu-ucapan" replace />}
            />
            <Route
              path="/card-maker"
              element={<Navigate to="/kartu-ucapan" replace />}
            />
            <Route
              path="/pembuat-kartu"
              element={<Navigate to="/kartu-ucapan" replace />}
            />
            <Route
              path="/kutipan"
              element={<Navigate to="/kartu-ucapan" replace />}
            />
            <Route
              path="/image-watermark"
              element={<Navigate to="/watermark-gambar" replace />}
            />
            <Route
              path="/watermark-foto"
              element={<Navigate to="/watermark-gambar" replace />}
            />
            <Route
              path="/watermark-image"
              element={<Navigate to="/watermark-gambar" replace />}
            />
            <Route
              path="/tanda-air-gambar"
              element={<Navigate to="/watermark-gambar" replace />}
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </PageShell>
      <RouteEffects />
    </BrowserRouter>
      </LocaleProvider>
    </ThemeProvider>
  );
}
