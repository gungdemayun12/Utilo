import {
  BadgePercent,
  Binary,
  Braces,
  CalendarDays,
  Crop,
  Contrast,
  Droplets,
  Eraser,
  EyeOff,
  FileSearch,
  FileText,
  Files,
  Fingerprint,
  Frame,
  GitCompareArrows,
  Hash,
  HeartPulse,
  IdCard,
  Image,
  ImageDown,
  ImageOff,
  Images,
  KeyRound,
  Layers,
  ListOrdered,
  Lock,
  LockOpen,
  Minimize2,
  Palette,
  PenLine,
  Percent,
  QrCode,
  Receipt,
  RefreshCw,
  Rotate3d,
  RotateCw,
  Ruler,
  ScanFace,
  ScanQrCode,
  Scaling,
  Scissors,
  Signature,
  Table2,
  Tags,
  Timer,
  Trash2,
  Type,
  WholeWord,
  type LucideIcon,
} from "lucide-react";
import { OFFICE_TOOLS, type OfficeToolId } from "./officeTools";
import { CREATIVE_TOOLS, type CreativeToolId } from "./creativeTools";

export type ToolCategory = "pdf" | "image" | "utility" | "document" | "office";

export type ToolId =
  | "compress-pdf"
  | "merge-pdf"
  | "split-pdf"
  | "rotate-pdf"
  | "delete-pages"
  | "page-numbers"
  | "watermark-pdf"
  | "pdf-to-text"
  | "pdf-to-jpg"
  | "pdf-to-png"
  | "pdf-to-word"
  | "lock-pdf"
  | "unlock-pdf"
  | "images-to-pdf"
  | "compress-image"
  | "convert-image"
  | "resize-image"
  | "rotate-image"
  | "reorder-pages"
  | "crop-pdf"
  | "sign-pdf"
  | "redact-pdf"
  | "qr-code"
  | "pas-photo"
  | "crop-image"
  | "compare-pdf"
  | "flatten-pdf"
  | "grayscale-pdf"
  | "metadata-pdf"
  | "text-to-pdf"
  | "password-generator"
  | "json-formatter"
  | "base64-url"
  | "hash-generator"
  | "word-counter"
  | "case-converter"
  | "timestamp-converter"
  | "color-converter"
  | "unit-converter"
  | "percent-calc"
  | "lorem-ipsum"
  | "table-to-csv"
  | "signature-maker"
  | "cv-builder"
  | "invoice"
  | "clean-text"
  | "compare-text"
  | "remove-photo-metadata"
  | "scan-qr"
  | "date-calculator"
  | "discount-calculator"
  | "bmi-calculator"
  | OfficeToolId
  | CreativeToolId;

export type ToolDefinition = {
  id: ToolId;
  route: string;
  name: string;
  wordmark: string;
  description: string;
  detail: string;
  icon: LucideIcon;
  category: ToolCategory;
  h1: string;
  seoTitle: string;
  seoDescription: string;
};

export const TOOLS: ToolDefinition[] = [
  {
    id: "compress-pdf",
    route: "/kompres-pdf",
    name: "Kompres PDF",
    wordmark: "Kompres",
    description: "Kecilkan PDF ke 200 KB, 500 KB, 1 MB, atau 2 MB.",
    detail:
      "Pilih target ukuran, lalu Utilo mencari hasil terkecil yang masih layak dibaca.",
    icon: FileText,
    category: "pdf",
    h1: "Kompres PDF ke ukuran yang kamu butuhkan.",
    seoTitle: "Kompres PDF ke 200 KB, 500 KB, 1 MB",
    seoDescription:
      "Kecilkan PDF sesuai batas portal kampus, CPNS, dan lamaran. Gratis, tanpa akun, dan tanpa batas jumlah unduhan.",
  },
  {
    id: "merge-pdf",
    route: "/gabung-pdf",
    name: "Gabung PDF",
    wordmark: "Gabung",
    description: "Satukan beberapa PDF jadi satu berkas.",
    detail:
      "Susun urutan berkas dengan tombol, lalu gabungkan tanpa mengubah halaman asli.",
    icon: Files,
    category: "pdf",
    h1: "Gabung PDF jadi satu berkas.",
    seoTitle: "Gabung PDF Online Jadi Satu Berkas",
    seoDescription:
      "Gabungkan beberapa PDF jadi satu. Atur urutan, hapus file, lalu unduh satu hasil yang siap dikirim.",
  },
  {
    id: "split-pdf",
    route: "/pisah-pdf",
    name: "Pisah PDF",
    wordmark: "Pisah",
    description: "Ambil halaman tertentu atau pecah per halaman.",
    detail:
      "Lihat thumbnail, pilih halaman, atau tulis rentang seperti 1-3, 5, 7-9.",
    icon: Scissors,
    category: "pdf",
    h1: "Pisah PDF, ambil yang perlu saja.",
    seoTitle: "Pisah PDF dan Ambil Halaman Tertentu",
    seoDescription:
      "Pisah PDF per halaman atau ambil rentang tertentu. Hasil bisa diunduh sebagai PDF atau ZIP.",
  },
  {
    id: "rotate-pdf",
    route: "/putar-pdf",
    name: "Putar PDF",
    wordmark: "Putar",
    description: "Putar halaman PDF 90, 180, atau 270 derajat.",
    detail:
      "Putar semua halaman atau pilih rentang tertentu. Hasil disimpan sebagai PDF baru.",
    icon: RotateCw,
    category: "pdf",
    h1: "Putar PDF supaya semua halaman tegak.",
    seoTitle: "Putar PDF Online: 90, 180, 270 Derajat",
    seoDescription:
      "Putar semua atau halaman tertentu di PDF dengan hasil rapi dan cepat. Tentukan sudut 90, 180, atau 270 derajat.",
  },
  {
    id: "delete-pages",
    route: "/hapus-halaman-pdf",
    name: "Hapus Halaman",
    wordmark: "Hapus halaman",
    description: "Buang halaman yang tidak diperlukan dari PDF.",
    detail:
      "Klik thumbnail halaman yang ingin dihapus, atau tulis rentang halaman.",
    icon: Trash2,
    category: "pdf",
    h1: "Hapus halaman yang tidak diperlukan.",
    seoTitle: "Hapus Halaman PDF Online",
    seoDescription:
      "Pilih halaman yang tidak diperlukan dan hapus dari PDF. Urutan halaman lain tetap.",
  },
  {
    id: "reorder-pages",
    route: "/susun-halaman-pdf",
    name: "Susun Halaman",
    wordmark: "Susun halaman",
    description: "Ubah urutan halaman PDF sesuai kebutuhan.",
    detail:
      "Pindahkan halaman naik atau turun lewat daftar pratinjau, atau balik seluruh urutan.",
    icon: ListOrdered,
    category: "pdf",
    h1: "Susun ulang halaman PDF.",
    seoTitle: "Susun Ulang Urutan Halaman PDF",
    seoDescription:
      "Ubah urutan halaman PDF dengan tombol naik, turun, atau balik seluruh urutan. Susunan baru siap diunduh dalam hitungan detik.",
  },
  {
    id: "crop-pdf",
    route: "/pangkas-pdf",
    name: "Pangkas PDF",
    wordmark: "Pangkas",
    description: "Potong margin dan tepi halaman PDF.",
    detail:
      "Atur margin atas, kanan, bawah, dan kiri. Pratinjau menunjukkan area yang dipakai.",
    icon: Crop,
    category: "pdf",
    h1: "Pangkas margin PDF.",
    seoTitle: "Pangkas PDF: Potong Margin Halaman",
    seoDescription:
      "Potong tepi dan margin PDF dengan pratinjau area pangkas. Atur tiap sisi, lalu unduh PDF baru.",
  },
  {
    id: "sign-pdf",
    route: "/tanda-tangan-pdf",
    name: "Tanda Tangan PDF",
    wordmark: "Tanda tangan",
    description: "Bubuhkan gambar tanda tangan ke halaman PDF.",
    detail:
      "Unggah foto tanda tangan, pilih posisi dan ukuran, lalu tempelkan pada halaman yang kamu tentukan.",
    icon: PenLine,
    category: "pdf",
    h1: "Bubuhkan tanda tangan ke PDF.",
    seoTitle: "Tanda Tangan PDF Online",
    seoDescription:
      "Tempel gambar tanda tangan ke PDF pada posisi dan ukuran pilihan. Cocok untuk kontrak, surat, dan formulir.",
  },
  {
    id: "redact-pdf",
    route: "/sensor-pdf",
    name: "Sensor PDF",
    wordmark: "Sensor",
    description: "Tutup data sensitif dengan blok hitam.",
    detail:
      "Gambar kotak di atas bagian yang ingin disamarkan, lalu simpan PDF dengan area itu tertutup.",
    icon: EyeOff,
    category: "pdf",
    h1: "Sensor bagian sensitif di PDF.",
    seoTitle: "Sensor PDF Online: Tutup Data Sensitif",
    seoDescription:
      "Tutup NIK, nomor rekening, atau data pribadi lain dengan blok hitam. Periksa pratinjau tiap halaman sebelum mengunduh.",
  },
  {
    id: "lock-pdf",
    route: "/kunci-pdf",
    name: "Kunci PDF",
    wordmark: "Kunci PDF",
    description: "Beri password pada PDF agar hanya bisa dibuka oleh yang berwenang.",
    detail: "Atur password buka dan password pemilik. PDF terkunci tidak bisa dibuka tanpa password yang benar.",
    icon: Lock,
    category: "pdf",
    h1: "Kunci PDF dengan password.",
    seoTitle: "Kunci PDF dengan Password Online",
    seoDescription: "Beri proteksi password pada PDF agar tidak sembarang orang bisa membukanya. Proses berjalan di perangkatmu, tidak ada file yang diunggah.",
  },
  {
    id: "page-numbers",
    route: "/nomor-halaman-pdf",
    name: "Nomor Halaman",
    wordmark: "Nomor halaman",
    description: "Tambahkan nomor halaman otomatis ke PDF.",
    detail:
      "Pilih posisi, format, ukuran, dan nomor awal. Berlaku untuk semua halaman.",
    icon: Hash,
    category: "pdf",
    h1: "Beri nomor halaman pada PDF.",
    seoTitle: "Tambah Nomor Halaman ke PDF",
    seoDescription:
      "Beri nomor halaman otomatis di posisi yang kamu pilih. Atur format, ukuran, dan nomor awal.",
  },
  {
    id: "watermark-pdf",
    route: "/watermark-pdf",
    name: "Watermark PDF",
    wordmark: "Watermark",
    description: "Beri tanda air teks pada setiap halaman.",
    detail:
      "Atur teks, ukuran, kemiringan, dan transparansi watermark. Cocok untuk draft dan arsip.",
    icon: Droplets,
    category: "pdf",
    h1: "Tandai PDF dengan watermark.",
    seoTitle: "Tambah Watermark ke PDF",
    seoDescription:
      "Beri tanda air teks pada PDF untuk dokumen kerja, draft, atau arsip. Atur posisi, ukuran, dan transparansi.",
  },
  {
    id: "pdf-to-text",
    route: "/pdf-ke-teks",
    name: "PDF ke Teks",
    wordmark: "PDF ke teks",
    description: "Ambil teks dari PDF dan simpan sebagai TXT.",
    detail:
      "Utilo membaca teks per halaman, menampilkannya untuk diperiksa, lalu menyiapkan file TXT.",
    icon: FileSearch,
    category: "pdf",
    h1: "Ambil teks dari PDF.",
    seoTitle: "PDF ke Teks: Salin Isi Dokumen",
    seoDescription:
      "Ambil teks dari PDF dan unduh sebagai TXT. Cocok untuk menyalin isi laporan atau catatan.",
  },
  {
    id: "pdf-to-jpg",
    route: "/pdf-ke-jpg",
    name: "PDF ke JPG",
    wordmark: "PDF ke JPG",
    description: "Ubah halaman PDF jadi gambar JPG.",
    detail:
      "Pilih 72, 150, atau 300 DPI, lalu unduh satu gambar atau ZIP semua halaman.",
    icon: ImageDown,
    category: "pdf",
    h1: "Ubah PDF jadi JPG.",
    seoTitle: "PDF ke JPG: Ubah Halaman Jadi Gambar",
    seoDescription:
      "Ubah halaman PDF jadi JPG dengan pilihan 72, 150, atau 300 DPI. Unduh satu gambar atau ZIP.",
  },
  {
    id: "pdf-to-png",
    route: "/pdf-ke-png",
    name: "PDF ke PNG",
    wordmark: "PDF ke PNG",
    description: "Ubah halaman PDF jadi PNG yang tajam.",
    detail:
      "Pilih resolusi dan rentang halaman. PNG cocok untuk gambar yang perlu detail bersih.",
    icon: Image,
    category: "pdf",
    h1: "Ubah PDF jadi PNG.",
    seoTitle: "PDF ke PNG: Gambar Tajam per Halaman",
    seoDescription:
      "Ubah halaman PDF jadi PNG berkualitas tinggi. Unduh satu gambar atau ZIP semua halaman.",
  },
  {
    id: "images-to-pdf",
    route: "/gambar-ke-pdf",
    name: "Gambar ke PDF",
    wordmark: "Gambar ke PDF",
    description: "Ubah JPG, PNG, dan WebP jadi PDF rapi.",
    detail:
      "Atur ukuran kertas A4 atau F4, margin, orientasi, dan urutan gambar.",
    icon: Images,
    category: "pdf",
    h1: "Ubah gambar jadi PDF yang rapi.",
    seoTitle: "Gambar ke PDF: JPG, PNG, WebP",
    seoDescription:
      "Ubah JPG, PNG, dan WebP jadi PDF rapi. Atur ukuran A4 atau F4, margin, dan urutan.",
  },
  {
    id: "compress-image",
    route: "/kompres-gambar",
    name: "Kompres Gambar",
    wordmark: "Kompres gambar",
    description: "Kecilkan foto tanpa mengubah rasio.",
    detail:
      "Tentukan target ukuran, dimensi maksimum, dan format keluaran untuk satu atau banyak gambar.",
    icon: Minimize2,
    category: "image",
    h1: "Kompres gambar tanpa kehilangan detail penting.",
    seoTitle: "Kompres Gambar ke 100 KB, 200 KB",
    seoDescription:
      "Kompres JPG, PNG, dan WebP ke target ukuran. Ubah dimensi dan format, lalu unduh satu file atau ZIP.",
  },
  {
    id: "convert-image",
    route: "/konversi-gambar",
    name: "Konversi Gambar",
    wordmark: "Konversi",
    description: "Ganti format gambar ke JPG, PNG, atau WebP.",
    detail:
      "Konversi satu atau banyak gambar sekaligus, lalu unduh hasilnya sebagai ZIP.",
    icon: RefreshCw,
    category: "image",
    h1: "Ganti format gambar tanpa ribet.",
    seoTitle: "Konversi Gambar: JPG, PNG, WebP",
    seoDescription:
      "Ubah format gambar sekaligus. Pilih JPG, PNG, atau WebP, lalu unduh satu file atau ZIP.",
  },
  {
    id: "resize-image",
    route: "/ubah-ukuran-gambar",
    name: "Ubah Ukuran",
    wordmark: "Ubah ukuran",
    description: "Perbesar atau perkecil gambar dengan rasio tetap.",
    detail:
      "Tentukan sisi terpanjang dalam piksel, pilih format, lalu proses satu atau banyak gambar.",
    icon: Scaling,
    category: "image",
    h1: "Ubah ukuran gambar sesuai kebutuhan.",
    seoTitle: "Ubah Ukuran Gambar Online",
    seoDescription:
      "Perkecil atau perbesar gambar ke dimensi yang kamu butuhkan. Rasio tetap, bisa untuk banyak file.",
  },
  {
    id: "rotate-image",
    route: "/putar-gambar",
    name: "Putar Gambar",
    wordmark: "Putar gambar",
    description: "Putar dan balik foto 90, 180, atau 270 derajat.",
    detail:
      "Putar satu atau banyak gambar sekaligus. Bisa dibalik horizontal atau vertikal.",
    icon: Rotate3d,
    category: "image",
    h1: "Putar gambar ke arah yang benar.",
    seoTitle: "Putar Gambar Online: 90, 180, 270 Derajat",
    seoDescription:
      "Putar foto 90, 180, atau 270 derajat, balik horizontal atau vertikal, lalu unduh satu file atau ZIP.",
  },
  {
    id: "qr-code",
    route: "/qr-code",
    name: "QR Code",
    wordmark: "QR code",
    description: "Buat QR code untuk tautan, teks, atau nomor.",
    detail:
      "Tulis isi QR, atur ukuran dan koreksi galat, lalu unduh sebagai PNG atau SVG.",
    icon: QrCode,
    category: "image",
    h1: "Buat QR code yang siap dicetak.",
    seoTitle: "Buat QR Code Online: PNG dan SVG",
    seoDescription:
      "Buat QR code dari tautan, teks, atau nomor. Atur ukuran dan koreksi galat, lalu unduh PNG atau SVG.",
  },
  {
    id: "pas-photo",
    route: "/pas-foto",
    name: "Pas Foto",
    wordmark: "Pas foto",
    description: "Buat pas foto 2x3, 3x4, dan 4x6 siap cetak.",
    detail:
      "Potong foto dengan rasio resmi, atur zoom dan posisi, lalu unduh dalam ukuran 300 DPI.",
    icon: ScanFace,
    category: "image",
    h1: "Buat pas foto dengan ukuran resmi.",
    seoTitle: "Buat Pas Foto 2x3, 3x4, 4x6 Online",
    seoDescription:
      "Potong foto jadi pas foto 2x3, 3x4, atau 4x6 dengan ukuran resmi. Atur zoom dan posisi wajah, lalu unduh JPG 300 DPI siap cetak.",
  },
  {
    id: "pdf-to-word",
    route: "/pdf-ke-word",
    name: "PDF ke Word",
    wordmark: "PDF ke Word",
    description: "Ubah PDF menjadi dokumen Word (.docx) yang bisa diedit.",
    detail:
      "Utilo mengekstrak teks dari setiap halaman PDF dan menyusunnya ke dalam file DOCX yang siap dibuka di Word atau Google Docs.",
    icon: FileText,
    category: "pdf",
    h1: "Ubah PDF jadi Word yang bisa diedit.",
    seoTitle: "PDF ke Word: Konversi PDF ke DOCX Online",
    seoDescription:
      "Ubah PDF menjadi dokumen Word (.docx) yang bisa diedit. Teks diekstrak per halaman dan disusun rapi. Gratis, tanpa akun, tanpa upload ke server.",
  },
  {
    id: "crop-image",
    route: "/pangkas-gambar",
    name: "Pangkas Gambar",
    wordmark: "Pangkas gambar",
    description: "Potong gambar ke rasio 1:1, 16:9, atau bebas.",
    detail:
      "Pilih rasio, atur zoom dan posisi, lalu simpan potongan dalam format pilihanmu.",
    icon: Frame,
    category: "image",
    h1: "Pangkas gambar sesuai kebutuhan.",
    seoTitle: "Pangkas Gambar Online: 1:1, 16:9, Bebas",
    seoDescription:
      "Potong gambar ke rasio persegi, lanskap, atau potret. Atur zoom dan posisi, lalu unduh hasil tanpa kehilangan detail.",
  },
  {
    id: "compare-pdf",
    route: "/bandingkan-pdf",
    name: "Bandingkan PDF",
    wordmark: "Bandingkan",
    description: "Temukan perbedaan antara dua versi PDF.",
    detail:
      "Utilo membandingkan halaman demi halaman secara visual dan teks, lalu menandai bagian yang berubah.",
    icon: GitCompareArrows,
    category: "pdf",
    h1: "Bandingkan dua PDF, lihat yang berubah.",
    seoTitle: "Bandingkan PDF: Cari Perbedaan Dua Versi",
    seoDescription:
      "Bandingkan dua PDF per halaman untuk melihat perbedaan visual dan teks. Cocok untuk revisi dokumen dan pengecekan kontrak.",
  },
  {
    id: "flatten-pdf",
    route: "/ratakan-pdf",
    name: "Ratakan PDF",
    wordmark: "Ratakan",
    description: "Jadikan isian formulir bagian dari halaman PDF.",
    detail:
      "Ubah isian formulir dan anotasi menjadi isi halaman agar hasilnya tidak bisa diubah lagi.",
    icon: Layers,
    category: "pdf",
    h1: "Ratakan formulir dan anotasi PDF.",
    seoTitle: "Ratakan PDF: Kunci Isian Formulir",
    seoDescription:
      "Ratakan isian formulir dan anotasi pada PDF supaya tampil sama di semua penampil dan tidak bisa diubah lagi.",
  },
  {
    id: "grayscale-pdf",
    route: "/pdf-hitam-putih",
    name: "PDF Hitam Putih",
    wordmark: "Hitam putih",
    description: "Ubah PDF berwarna menjadi abu-abu atau hitam putih.",
    detail:
      "Pilih nada abu-abu atau kontras tinggi, atur resolusi, lalu unduh PDF siap cetak.",
    icon: Contrast,
    category: "pdf",
    h1: "Ubah PDF jadi hitam putih.",
    seoTitle: "Ubah PDF ke Hitam Putih atau Abu-abu",
    seoDescription:
      "Konversi PDF berwarna menjadi abu-abu atau hitam putih kontras tinggi. Atur resolusi 150 sampai 300 DPI untuk hasil cetak.",
  },
  {
    id: "metadata-pdf",
    route: "/metadata-pdf",
    name: "Metadata PDF",
    wordmark: "Metadata",
    description: "Lihat, ubah, atau hapus metadata PDF.",
    detail:
      "Periksa judul, penulis, dan pembuat PDF, lalu ubah nilainya atau bersihkan seluruhnya sebelum dikirim.",
    icon: Tags,
    category: "pdf",
    h1: "Kelola metadata PDF.",
    seoTitle: "Edit Metadata PDF: Judul, Penulis, Kata Kunci",
    seoDescription:
      "Lihat dan ubah metadata PDF seperti judul, penulis, subjek, dan kata kunci, atau hapus seluruhnya sebelum berkas dikirim.",
  },
  {
    id: "text-to-pdf",
    route: "/teks-ke-pdf",
    name: "Teks ke PDF",
    wordmark: "Teks ke PDF",
    description: "Ubah teks biasa atau file TXT jadi PDF rapi.",
    detail:
      "Tempel teks, pilih ukuran kertas A4, F4, atau Letter, lalu unduh PDF siap kirim.",
    icon: FileText,
    category: "pdf",
    h1: "Ubah teks jadi PDF yang rapi.",
    seoTitle: "Teks ke PDF: Ubah TXT Jadi PDF",
    seoDescription:
      "Tempel teks atau unggah TXT, pilih ukuran kertas dan huruf, lalu unduh PDF rapi dengan halaman terformat otomatis.",
  },
  {
    id: "password-generator",
    route: "/generator-password",
    name: "Generator Password",
    wordmark: "Password",
    description: "Buat password acak yang kuat dengan crypto.getRandomValues.",
    detail:
      "Atur panjang 8-128 karakter, pilih huruf, angka, simbol, dan cek entropi kekuatannya.",
    icon: KeyRound,
    category: "utility",
    h1: "Buat password acak yang kuat dan aman.",
    seoTitle: "Generator Password Acak & Kuat",
    seoDescription:
      "Buat kata sandi acak yang aman langsung di perangkat dengan crypto.getRandomValues, lengkap dengan hitungan entropi.",
  },
  {
    id: "json-formatter",
    route: "/format-json",
    name: "Format & Validasi JSON",
    wordmark: "JSON",
    description: "Rapikan, minify, urutkan key, dan validasi sintaks JSON.",
    detail:
      "Tempel JSON untuk mengecek error sintaks, merapikan indentasi, atau mengunduh file .json.",
    icon: Braces,
    category: "utility",
    h1: "Format dan validasi JSON dengan cepat.",
    seoTitle: "Format & Validasi JSON Online",
    seoDescription:
      "Rapikan, minify, urutkan key, dan periksa kesalahan sintaks JSON secara lokal dengan batas kedalaman yang aman.",
  },
  {
    id: "base64-url",
    route: "/base64-url",
    name: "Base64, URL & JWT",
    wordmark: "Encode/Decode",
    description: "Encode/decode Base64 UTF-8, URL, dan inspeksi payload JWT.",
    detail:
      "Ubah teks ke Base64 atau URL encoding dengan dukungan UTF-8 penuh, serta lihat isi JWT.",
    icon: Binary,
    category: "utility",
    h1: "Encode, decode Base64, URL, dan periksa JWT.",
    seoTitle: "Base64 UTF-8, URL Encoder & JWT Inspector",
    seoDescription:
      "Encode dan decode Base64 UTF-8, URL encoding, serta inspeksi header dan payload JWT secara lokal.",
  },
  {
    id: "hash-generator",
    route: "/generator-hash",
    name: "Generator Hash & Checksum",
    wordmark: "Hash",
    description: "Hitung SHA-256, SHA-384, SHA-512 untuk teks atau file.",
    detail:
      "Hasilkan hash kriptografis dan bandingkan checksum resmi untuk verifikasi integritas file.",
    icon: Fingerprint,
    category: "utility",
    h1: "Hitung hash SHA-256/512 dan cek integritas file.",
    seoTitle: "Generator Hash SHA-256 & Cek Checksum File",
    seoDescription:
      "Hitung hash SHA-256, SHA-384, SHA-512 untuk teks atau file lokal dan bandingkan checksum secara aman.",
  },
  {
    id: "word-counter",
    route: "/hitung-kata",
    name: "Hitung Kata",
    wordmark: "Hitung kata",
    description: "Hitung kata, karakter, kalimat, dan paragraf dari teks.",
    detail:
      "Tempel atau ketik teks, lalu lihat statistik lengkap: kata, karakter, kalimat, paragraf, baris, dan estimasi waktu baca.",
    icon: WholeWord,
    category: "utility",
    h1: "Hitung kata dan karakter dari teks.",
    seoTitle: "Hitung Kata, Karakter & Paragraf Online",
    seoDescription:
      "Hitung kata, karakter, kalimat, paragraf, dan baris dari teks secara langsung. Cocok untuk penulis, mahasiswa, dan editor.",
  },
  {
    id: "case-converter",
    route: "/ubah-kapital",
    name: "Ubah Kapital",
    wordmark: "Ubah kapital",
    description: "Ubah teks ke KAPITAL, kecil, Title Case, camelCase, dan lainnya.",
    detail:
      "Konversi teks ke delapan format huruf: KAPITAL, kecil, Title Case, Sentence case, camelCase, PascalCase, snake_case, dan kebab-case.",
    icon: Type,
    category: "utility",
    h1: "Ubah format huruf teks dengan cepat.",
    seoTitle: "Ubah Kapital Teks: UPPER, lower, Title, camelCase",
    seoDescription:
      "Konversi teks ke KAPITAL, kecil, Title Case, Sentence case, camelCase, PascalCase, snake_case, atau kebab-case seketika.",
  },
  {
    id: "timestamp-converter",
    route: "/timestamp",
    name: "Unix Timestamp",
    wordmark: "Timestamp",
    description: "Konversi Unix timestamp ke tanggal, atau tanggal ke timestamp.",
    detail:
      "Ubah Unix timestamp (detik atau milidetik) ke tanggal yang terbaca, atau masukkan tanggal untuk melihat timestamp-nya.",
    icon: Timer,
    category: "utility",
    h1: "Konversi Unix timestamp ke tanggal dan sebaliknya.",
    seoTitle: "Konversi Unix Timestamp ke Tanggal",
    seoDescription:
      "Ubah Unix timestamp ke tanggal dan waktu, atau konversi tanggal ke Unix timestamp dalam detik maupun milidetik.",
  },
  {
    id: "color-converter",
    route: "/konversi-warna",
    name: "Konversi Warna",
    wordmark: "Warna",
    description: "Konversi warna antara HEX, RGB, dan HSL.",
    detail:
      "Masukkan HEX, RGB, atau HSL, lalu lihat nilai yang setara secara langsung. Cocok untuk desainer dan pengembang web.",
    icon: Palette,
    category: "utility",
    h1: "Konversi warna HEX, RGB, dan HSL.",
    seoTitle: "Konversi Warna HEX ke RGB ke HSL Online",
    seoDescription:
      "Ubah kode warna HEX ke RGB dan HSL, atau sebaliknya, langsung di halaman ini. Tidak perlu menginstal aplikasi.",
  },
  {
    id: "unit-converter",
    route: "/konversi-satuan",
    name: "Konversi Satuan",
    wordmark: "Konversi satuan",
    description: "Konversi panjang, berat, suhu, luas, volume, kecepatan, dan lainnya.",
    detail:
      "Pilih kategori satuan, masukkan nilai, dan lihat hasil konversi ke semua satuan sekaligus.",
    icon: Ruler,
    category: "utility",
    h1: "Konversi satuan dengan cepat.",
    seoTitle: "Konversi Satuan: Panjang, Berat, Suhu, Volume",
    seoDescription:
      "Konversi panjang, berat, suhu, luas, volume, kecepatan, waktu, dan data digital. Semua satuan diproses langsung di halaman ini.",
  },
  {
    id: "percent-calc",
    route: "/persen",
    name: "Kalkulator Persen",
    wordmark: "Persen",
    description: "Hitung persentase, perubahan %, tambah/kurang persen.",
    detail:
      "Lima mode kalkulasi: X% dari Y, X adalah berapa % dari Y, perubahan %, tambah %, dan kurang %.",
    icon: Percent,
    category: "utility",
    h1: "Hitung persentase dengan mudah.",
    seoTitle: "Kalkulator Persentase Online",
    seoDescription:
      "Hitung X% dari Y, perubahan persentase, diskon, kenaikan harga, dan lebih banyak lagi. Langkah kalkulasi ditampilkan.",
  },
  {
    id: "lorem-ipsum",
    route: "/lorem-ipsum",
    name: "Lorem Ipsum",
    wordmark: "Lorem ipsum",
    description: "Buat teks dummy Lorem Ipsum untuk desain dan prototipe.",
    detail:
      "Atur jumlah paragraf, kalimat, atau kata. Pratinjau langsung tampil dan bisa disalin dengan satu klik.",
    icon: FileText,
    category: "utility",
    h1: "Buat teks dummy Lorem Ipsum.",
    seoTitle: "Generator Lorem Ipsum: Paragraf, Kalimat, Kata",
    seoDescription:
      "Buat teks Lorem Ipsum dengan jumlah paragraf, kalimat, atau kata yang kamu tentukan. Pratinjau langsung, salin dengan satu klik.",
  },
  {
    id: "table-to-csv",
    route: "/tabel-ke-csv",
    name: "Tabel ke CSV",
    wordmark: "Tabel ke CSV",
    description: "Ubah data tabel dari Excel atau Sheets menjadi file CSV.",
    detail: "Tempel data dari Excel, Google Sheets, atau tabel HTML. Pratinjau langsung tampil, lalu unduh CSV atau salin hasilnya.",
    icon: Table2,
    category: "utility",
    h1: "Ubah tabel menjadi CSV.",
    seoTitle: "Tabel ke CSV: Konversi Data Excel ke CSV Online",
    seoDescription: "Tempel data dari Excel, Google Sheets, atau tabel HTML lalu unduh sebagai CSV. Deteksi pemisah otomatis, pratinjau langsung, gratis.",
  },
  {
    id: "signature-maker",
    route: "/tanda-tangan",
    name: "Pembuat Tanda Tangan",
    wordmark: "Tanda tangan",
    description: "Buat tanda tangan digital PNG transparan dari coretan, teks, atau foto.",
    detail:
      "Gambar langsung di kanvas, ketik nama dengan font kursif, atau upload foto tanda tangan. Unduh PNG transparan siap pakai.",
    icon: Signature,
    category: "document",
    h1: "Buat tanda tangan digital yang siap dipakai.",
    seoTitle: "Pembuat Tanda Tangan Digital Online",
    seoDescription:
      "Buat tanda tangan digital PNG transparan secara gratis. Gambar di kanvas, ketik nama, atau upload foto tanda tangan. Siap untuk PDF, Word, dan email.",
  },
  {
    id: "cv-builder",
    route: "/buat-cv",
    name: "Pembuat CV",
    wordmark: "CV",
    description: "Susun CV rapi dalam hitungan menit, lalu unduh PDF.",
    detail:
      "Isi data diri, pengalaman, dan keahlian. Pilih template, warna aksen, dan kerapatan, lalu unduh PDF siap kirim.",
    icon: IdCard,
    category: "document",
    h1: "Buat CV rapi tanpa mengatur tata letak.",
    seoTitle: "Pembuat CV Online: PDF Rapi Siap Kirim",
    seoDescription:
      "Buat CV atau resume dengan template rapi, pratinjau langsung, dan hasil PDF. Isi data diri, pengalaman, pendidikan, dan keahlian, lalu unduh.",
  },
  {
    id: "invoice",
    route: "/buat-invoice",
    name: "Pembuat Invoice",
    wordmark: "Invoice",
    description: "Susun faktur rapi dengan empat pilihan tata letak, lalu unduh PDF.",
    detail:
      "Isi data pengirim, klien, dan rincian. Pilih tata letak, warna aksen, dan ukuran kertas, lalu unduh PDF siap kirim.",
    icon: Receipt,
    category: "document",
    h1: "Buat faktur rapi tanpa mengatur tata letak.",
    seoTitle: "Pembuat Invoice Online: PDF Rapi Siap Kirim",
    seoDescription:
      "Buat invoice atau faktur dengan pilihan tata letak, pratinjau langsung, dan hasil PDF. Isi pengirim, klien, dan rincian, lalu unduh.",
  },
  {
    id: "unlock-pdf",
    route: "/buka-pdf",
    name: "Hapus Password PDF",
    wordmark: "Hapus password",
    description: "Hapus proteksi password dari PDF yang kamu miliki.",
    detail: "Masukkan password yang benar, dan Utilo akan menghasilkan PDF baru tanpa password.",
    icon: LockOpen,
    category: "pdf",
    h1: "Hapus password dari PDF.",
    seoTitle: "Hapus Password PDF Online",
    seoDescription: "Lepas proteksi password dari PDF. Masukkan password yang benar dan unduh versi PDF tanpa password. Proses berjalan di perangkatmu.",
  },
  {
    id: "clean-text",
    route: "/rapikan-teks",
    name: "Rapikan Teks",
    wordmark: "Rapikan teks",
    description:
      "Rapikan teks: hapus duplikat, baris kosong, spasi ganda, dan karakter tak terlihat.",
    detail:
      "Tempel teks berantakan, pilih aturan rapikan, urutkan baris bila perlu, lalu salin atau unduh sebagai .txt.",
    icon: Eraser,
    category: "utility",
    h1: "Rapikan teks berantakan jadi bersih.",
    seoTitle: "Rapikan Teks Online: Hapus Duplikat & Spasi Ganda",
    seoDescription:
      "Rapikan teks langsung di browser: hapus baris duplikat dan kosong, rapatkan spasi, buang karakter tak terlihat, urutkan baris. Gratis tanpa unggah.",
  },
  {
    id: "compare-text",
    route: "/bandingkan-teks",
    name: "Bandingkan Teks",
    wordmark: "Bandingkan teks",
    description:
      "Bandingkan dua teks per baris atau per kata dan lihat bagian yang berubah.",
    detail:
      "Tempel teks lama dan teks baru. Perbedaan ditandai hijau untuk tambahan dan merah untuk yang dihapus.",
    icon: GitCompareArrows,
    category: "utility",
    h1: "Bandingkan dua teks dan temukan perbedaannya.",
    seoTitle: "Bandingkan Teks Online: Diff per Baris & Kata",
    seoDescription:
      "Bandingkan dua teks untuk melihat tambahan, penghapusan, dan bagian yang sama per baris atau per kata. Berjalan di browser tanpa mengunggah teks.",
  },
  {
    id: "remove-photo-metadata",
    route: "/hapus-metadata-foto",
    name: "Hapus Metadata Foto",
    wordmark: "Hapus metadata",
    description: "Buang EXIF, lokasi GPS, XMP, dan metadata lain dari foto.",
    detail:
      "Lihat metadata yang tertanam sebelum dihapus, lalu unduh foto bersih yang disimpan ulang tanpa metadata.",
    icon: ImageOff,
    category: "image",
    h1: "Hapus metadata dan lokasi GPS dari foto.",
    seoTitle: "Hapus Metadata Foto: EXIF & GPS Online",
    seoDescription:
      "Inspeksi dan hapus metadata EXIF, lokasi GPS, XMP, komentar, dan profil warna dari foto JPG, PNG, atau WebP. Proses di browser tanpa unggah.",
  },
  {
    id: "scan-qr",
    route: "/scan-qr",
    name: "Pembaca QR Code",
    wordmark: "Pembaca QR",
    description: "Baca isi QR code dari gambar JPG, PNG, atau WebP secara offline.",
    detail:
      "Unggah screenshot atau foto QR code, lalu lihat teks hasilnya. Tautan http atau https bisa dibuka langsung.",
    icon: ScanQrCode,
    category: "image",
    h1: "Baca QR code dari gambar.",
    seoTitle: "Pembaca QR Code Online dari Gambar",
    seoDescription:
      "Scan dan baca QR code dari gambar JPG, PNG, atau WebP. Hasil teks bisa disalin atau diunduh. Diproses di browser tanpa unggah.",
  },
  {
    id: "date-calculator",
    route: "/kalkulator-tanggal",
    name: "Kalkulator Tanggal",
    wordmark: "Tanggal",
    description:
      "Hitung selisih tanggal, tambah/kurang hari, minggu, bulan, tahun, dan usia.",
    detail:
      "Tiga mode: selisih dua tanggal, geser tanggal maju atau mundur, dan hitung usia lengkap dengan hari ulang tahun berikutnya.",
    icon: CalendarDays,
    category: "utility",
    h1: "Hitung selisih tanggal, tambah hari, dan usia.",
    seoTitle: "Kalkulator Tanggal Online: Selisih, Tambah, Usia",
    seoDescription:
      "Hitung selisih dua tanggal, tambah atau kurangi hari, minggu, bulan, tahun, dan hitung usia dari tanggal lahir. Akurat dan berjalan di browser.",
  },
  {
    id: "discount-calculator",
    route: "/kalkulator-diskon",
    name: "Kalkulator Diskon",
    wordmark: "Diskon",
    description: "Hitung harga setelah diskon, diskon bertumpuk, dan pajak.",
    detail:
      "Masukkan harga, diskon utama, diskon tambahan, dan pajak. Rincian hemat dan harga akhir langsung tampil.",
    icon: BadgePercent,
    category: "utility",
    h1: "Hitung harga akhir setelah diskon dan pajak.",
    seoTitle: "Kalkulator Diskon Online: Harga Akhir, Diskon Ganda, Pajak",
    seoDescription:
      "Hitung harga setelah diskon, diskon bertumpuk, dan pajak dengan rincian lengkap. Cocok untuk belanja online dan kasir.",
  },
  {
    id: "bmi-calculator",
    route: "/kalkulator-bmi",
    name: "Kalkulator BMI",
    wordmark: "BMI",
    description: "Hitung indeks massa tubuh (BMI) dan rentang berat sehat.",
    detail:
      "Masukkan berat dalam kg dan tinggi dalam cm. Lihat nilai BMI, kategori WHO, rentang sehat, dan saran berat.",
    icon: HeartPulse,
    category: "utility",
    h1: "Hitung BMI dan rentang berat sehat.",
    seoTitle: "Kalkulator BMI Online: Indeks Massa Tubuh & Rentang Sehat",
    seoDescription:
      "Hitung BMI dari berat dan tinggi badan, lihat kategori WHO, rentang berat sehat, dan selisih menuju rentang ideal. Gratis di browser.",
  },
  ...OFFICE_TOOLS,
  ...CREATIVE_TOOLS,
];

import type { Locale } from "../lib/i18n/locale";
import { TOOLS_EN } from "./tools.en";

export const TOOL_BY_ID = Object.fromEntries(
  TOOLS.map((tool) => [tool.id, tool]),
) as Record<ToolId, ToolDefinition>;

export function getTools(locale: Locale = "id"): ToolDefinition[] {
  if (locale === "id") return TOOLS;
  return TOOLS.map((tool) => ({
    ...tool,
    ...TOOLS_EN[tool.id],
  }));
}

export function getTool(id: ToolId, locale: Locale = "id"): ToolDefinition {
  const base = TOOL_BY_ID[id];
  if (locale === "id") return base;
  return {
    ...base,
    ...TOOLS_EN[id],
  };
}

export function getRelatedTools(
  id: ToolId,
  limit = 3,
  locale: Locale = "id",
): ToolDefinition[] {
  return getTools(locale)
    .filter((tool) => tool.id !== id)
    .slice(0, limit);
}

export function getNavLinks(locale: Locale = "id") {
  return [
    { href: "/#alat", label: locale === "en" ? "Tools" : "Alat" },
    { href: "/privasi", label: locale === "en" ? "Privacy" : "Privasi" },
  ];
}

export const NAV_LINKS = getNavLinks("id");
