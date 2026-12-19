import {
  AlignLeft,
  FileDown,
  FileJson,
  FileSpreadsheet,
  FileType,
  FileUp,
  Presentation,
  Scissors,
  type LucideIcon,
} from "lucide-react";

export type OfficeToolId =
  | "word-to-pdf"
  | "word-to-text"
  | "word-extract-pages"
  | "pptx-to-pdf"
  | "xlsx-to-csv"
  | "csv-to-xlsx"
  | "text-to-word"
  | "csv-to-json"
  | "xlsx-to-pdf"
  | "xlsx-to-json"
  | "json-to-csv";

export type OfficeToolDefinition = {
  id: OfficeToolId;
  route: string;
  name: string;
  wordmark: string;
  description: string;
  detail: string;
  icon: LucideIcon;
  category: "office";
  h1: string;
  seoTitle: string;
  seoDescription: string;
};

export const OFFICE_TOOLS: OfficeToolDefinition[] = [
  {
    id: "word-to-pdf",
    route: "/word-ke-pdf",
    name: "Word ke PDF",
    wordmark: "Word ke PDF",
    description: "Ubah dokumen Word (.docx) jadi PDF yang rapi.",
    detail:
      "Atur ukuran kertas dan nomor halaman. Judul, paragraf, daftar, dan tabel ikut dipindahkan.",
    icon: FileDown,
    category: "office",
    h1: "Ubah dokumen Word menjadi PDF.",
    seoTitle: "Word ke PDF Online: DOCX Jadi PDF Rapi",
    seoDescription:
      "Konversi DOCX ke PDF di perangkatmu. Judul, paragraf, daftar, dan tabel disusun ulang; pilih ukuran kertas dan nomor halaman. Tanpa unggah ke server.",
  },
  {
    id: "word-to-text",
    route: "/word-ke-teks",
    name: "Word ke Teks",
    wordmark: "Word ke teks",
    description: "Ambil teks bersih dari dokumen Word (.docx).",
    detail:
      "Semua paragraf, daftar, dan isi tabel diekstrak menjadi file teks biasa yang mudah disalin.",
    icon: AlignLeft,
    category: "office",
    h1: "Ambil teks dari dokumen Word.",
    seoTitle: "Word ke Teks: Ekstrak Teks DOCX Online",
    seoDescription:
      "Ekstrak teks dari file DOCX menjadi TXT biasa. Paragraf, daftar, dan tabel disusun rapi. Proses berjalan di browser tanpa unggahan.",
  },
  {
    id: "word-extract-pages",
    route: "/potong-word",
    name: "Potong Halaman Word",
    wordmark: "Potong Word",
    description: "Ambil satu atau beberapa halaman dari dokumen Word.",
    detail:
      "Word tidak menyimpan batas halaman tetap. Utilo mengubah DOCX ke PDF dulu, menunjukkan jumlah halamannya, lalu mengambil halaman pilihanmu.",
    icon: Scissors,
    category: "office",
    h1: "Ambil satu halaman dari dokumen Word.",
    seoTitle: "Potong Halaman Word: Ambil Halaman dari DOCX",
    seoDescription:
      "Ekstrak halaman tertentu dari dokumen Word (.docx). File diubah ke PDF dulu untuk memastikan batas halaman, lalu halaman pilihan diunduh sebagai PDF. Tanpa unggah.",
  },
  {
    id: "pptx-to-pdf",
    route: "/ppt-ke-pdf",
    name: "PowerPoint ke PDF",
    wordmark: "PPT ke PDF",
    description: "Ubah presentasi PowerPoint (.pptx) jadi PDF.",
    detail:
      "Setiap slide menjadi satu halaman PDF dengan judul, poin, dan teks tabel yang disusun ulang.",
    icon: Presentation,
    category: "office",
    h1: "Ubah presentasi PowerPoint menjadi PDF.",
    seoTitle: "PowerPoint ke PDF Online: PPTX Jadi PDF",
    seoDescription:
      "Konversi presentasi PPTX menjadi PDF, satu halaman per slide. Judul dan poin teks disusun ulang. Proses di perangkatmu, tanpa akun.",
  },
  {
    id: "xlsx-to-csv",
    route: "/excel-ke-csv",
    name: "Excel ke CSV",
    wordmark: "Excel ke CSV",
    description: "Ubah spreadsheet Excel (.xlsx) jadi CSV.",
    detail:
      "Pilih sheet yang mau diambil, lalu unduh sebagai CSV dengan pemisah koma, titik koma, atau tab.",
    icon: FileSpreadsheet,
    category: "office",
    h1: "Ubah Excel menjadi CSV.",
    seoTitle: "Excel ke CSV Online: XLSX Jadi CSV",
    seoDescription:
      "Konversi file XLSX ke CSV. Pilih sheet, tentukan pemisah kolom, dan unduh. Tanggal dan angka diformat agar tetap terbaca. Tanpa unggah.",
  },
  {
    id: "csv-to-xlsx",
    route: "/csv-ke-excel",
    name: "CSV ke Excel",
    wordmark: "CSV ke Excel",
    description: "Ubah CSV atau TXT tabel jadi spreadsheet Excel (.xlsx).",
    detail:
      "Pemisah kolom dideteksi otomatis, angka disimpan sebagai angka, dan baris pertama bisa dijadikan judul tebal.",
    icon: FileUp,
    category: "office",
    h1: "Ubah CSV menjadi spreadsheet Excel.",
    seoTitle: "CSV ke Excel Online: CSV Jadi XLSX",
    seoDescription:
      "Ubah CSV menjadi file XLSX dengan deteksi pemisah otomatis, kolom angka, dan judul tebal. Proses di browser tanpa unggahan.",
  },
  {
    id: "text-to-word",
    route: "/teks-ke-word",
    name: "Teks ke Word",
    wordmark: "Teks ke Word",
    description: "Susun teks atau catatan jadi dokumen Word (.docx).",
    detail:
      "Tempel teks, pilih huruf, ukuran, dan kertas. Baris berawalan # jadi judul, dan baris berawalan - jadi daftar.",
    icon: FileType,
    category: "office",
    h1: "Ubah teks menjadi dokumen Word.",
    seoTitle: "Teks ke Word Online: TXT ke DOCX",
    seoDescription:
      "Ubah teks, catatan, atau TXT menjadi dokumen DOCX. Deteksi judul dari #, daftar dari -, pilih huruf dan ukuran kertas. Tanpa akun.",
  },
  {
    id: "csv-to-json",
    route: "/csv-ke-json",
    name: "CSV ke JSON",
    wordmark: "CSV ke JSON",
    description: "Ubah CSV atau TXT tabel jadi JSON.",
    detail:
      "Baris pertama dipakai sebagai nama properti. Bisa juga menghasilkan array of arrays atau JSON berformat.",
    icon: FileJson,
    category: "office",
    h1: "Ubah CSV menjadi JSON.",
    seoTitle: "CSV ke JSON Online: Konversi Tabel ke JSON",
    seoDescription:
      "Konversi CSV ke JSON dengan header kolom, deteksi pemisah otomatis, dan pratinjau hasil. Berjalan di perangkatmu tanpa unggahan.",
  },
  {
    id: "xlsx-to-pdf",
    route: "/excel-ke-pdf",
    name: "Excel ke PDF",
    wordmark: "Excel ke PDF",
    description: "Ubah spreadsheet Excel (.xlsx) jadi PDF yang rapi.",
    detail:
      "Pilih sheet, ukuran kertas, orientasi, dan skala kolom. Baris judul diulang di setiap halaman dan nomor halaman bisa ditambahkan.",
    icon: FileDown,
    category: "office",
    h1: "Ubah spreadsheet Excel menjadi PDF.",
    seoTitle: "Excel ke PDF Online: XLSX Jadi PDF Rapi",
    seoDescription:
      "Konversi Excel XLSX ke PDF dengan pilihan sheet, kertas A4/F4/Letter, orientasi, skala kolom, dan nomor halaman. Berjalan di browser tanpa unggah.",
  },
  {
    id: "xlsx-to-json",
    route: "/excel-ke-json",
    name: "Excel ke JSON",
    wordmark: "Excel ke JSON",
    description: "Ubah spreadsheet Excel (.xlsx) menjadi data JSON.",
    detail:
      "Pilih sheet, bentuk array of objects atau array of arrays, baris judul, dan format rapi.",
    icon: FileJson,
    category: "office",
    h1: "Ubah spreadsheet Excel menjadi JSON.",
    seoTitle: "Excel ke JSON Online: XLSX Jadi JSON",
    seoDescription:
      "Konversi Excel XLSX ke JSON: pilih sheet, bentuk array of objects atau arrays, baris judul, dan format rapi. Pratinjau langsung, tanpa unggah.",
  },
  {
    id: "json-to-csv",
    route: "/json-ke-csv",
    name: "JSON ke CSV",
    wordmark: "JSON ke CSV",
    description: "Ubah file JSON jadi CSV yang siap dibuka di Excel.",
    detail:
      "Mendukung array objek, array baris, objek tunggal, dan daftar nilai. Objek bertingkat diratakan dengan titik.",
    icon: FileSpreadsheet,
    category: "office",
    h1: "Ubah JSON menjadi CSV.",
    seoTitle: "JSON ke CSV Online: Konversi JSON ke Tabel",
    seoDescription:
      "Konversi file JSON ke CSV: array objek, array baris, atau objek tunggal. Ratakan objek bertingkat, pilih pemisah, pratinjau hasil. Tanpa unggah.",
  },
];
