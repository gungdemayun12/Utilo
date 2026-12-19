# Utilo

Alat PDF, Office, gambar, dan utilitas untuk pekerjaan sehari-hari. Utilo kecilkan berkas lamaran, gabung lampiran, rapikan halaman hasil scan, ubah Word/PowerPoint/Excel, siapkan pas foto, buat tanda tangan, susun CV, rapikan teks, dan konversi format tanpa akun, tanpa biaya, dan tanpa watermark.

Situs ini berupa aplikasi React yang dimuat sekali, lalu bekerja di tab yang sedang dipakai. File yang kamu pilih dibaca oleh halaman alat, tidak dikirim ke endpoint unggah, dan tidak disimpan setelah sesi selesai.

Nama file hasil unduhan selalu ditandai akhiran `-utilo` sebelum ekstensi (mis. `laporan.pdf` menjadi `laporan-utilo.pdf`) supaya berkas yang pernah lewat Utilo mudah dikenali. Isi dokumen tetap bersih: tidak ada cap air, logo, atau tulisan Utilo di dalam halaman PDF.

Antarmuka mendukung mode tema Terang, Gelap, dan mengikuti Sistem (dengan transisi View Transitions yang mematuhi `prefers-reduced-motion`), serta dukungan dwibahasa penuh Bahasa Indonesia (`id`) dan Bahasa Inggris (`en`).

## Daftar alat

### PDF: ubah dan sunting

- **Kompres PDF** (`/kompres-pdf`): target 200 KB, 500 KB, 1 MB, 2 MB, atau ukuran kustom.
- **Gabung PDF** (`/gabung-pdf`): satukan beberapa PDF dengan urutan yang bisa diatur.
- **Pisah PDF** (`/pisah-pdf`): ambil rentang halaman, halaman tertentu, atau pecah per halaman.
- **Putar PDF** (`/putar-pdf`): putar 90, 180, atau 270 derajat untuk semua atau sebagian halaman.
- **Hapus Halaman** (`/hapus-halaman-pdf`): buang halaman lewat thumbnail atau rentang.
- **Susun Halaman** (`/susun-halaman-pdf`): ubah urutan halaman lewat tombol naik, turun, atau balik urutan.
- **Pangkas PDF** (`/pangkas-pdf`): potong margin atas, kanan, bawah, dan kiri dengan pratinjau area.
- **Nomor Halaman** (`/nomor-halaman-pdf`): nomor otomatis dengan format, posisi, ukuran, dan nomor awal.
- **Watermark PDF** (`/watermark-pdf`): watermark teks dengan ukuran, arah, dan transparansi.
- **Tanda Tangan PDF** (`/tanda-tangan-pdf`): tempel gambar tanda tangan pada posisi dan ukuran pilihan.
- **Sensor PDF** (`/sensor-pdf`): tutup area sensitif dengan blok hitam yang ikut tersimpan.
- **Ratakan PDF** (`/ratakan-pdf`): jadikan isian formulir bagian dari halaman, opsional bersihkan anotasi dan transparansi.
- **Metadata PDF** (`/metadata-pdf`): lihat, ubah, atau hapus judul, penulis, subjek, kata kunci, pembuat, dan produsen.
- **Bandingkan PDF** (`/bandingkan-pdf`): bandingkan dua versi per halaman secara visual dan teks.

### Konversi PDF

- **PDF ke Teks** (`/pdf-ke-teks`): baca lapisan teks dan simpan sebagai TXT.
- **PDF ke JPG** (`/pdf-ke-jpg`): render halaman jadi JPG pada 72, 150, atau 300 DPI.
- **PDF ke PNG** (`/pdf-ke-png`): render halaman jadi PNG.
- **PDF Hitam Putih** (`/pdf-hitam-putih`): ubah halaman jadi abu-abu atau hitam putih pada 150, 200, atau 300 DPI.
- **Gambar ke PDF** (`/gambar-ke-pdf`): susun JPG, PNG, dan WebP ke halaman A4 atau F4.
- **Teks ke PDF** (`/teks-ke-pdf`): ubah teks tempelan atau file TXT jadi PDF rapi (A4, F4, Letter).

### Office

- **Word ke PDF** (`/word-ke-pdf`): susun DOCX menjadi PDF (A4, F4, Letter) dengan paragraf, daftar, dan tabel.
- **Word ke Teks** (`/word-ke-teks`): ambil teks polos dari DOCX untuk disalin atau diunduh sebagai TXT.
- **Potong Halaman Word** (`/potong-word`): ubah DOCX ke PDF dulu untuk melihat jumlah halaman, lalu ambil halaman pilihan sebagai PDF baru.
- **PPT ke PDF** (`/ppt-ke-pdf`): ubah presentasi PPTX menjadi PDF dengan satu halaman per slide.
- **Excel ke CSV** (`/excel-ke-csv`): pilih sheet dari XLSX lalu unduh sebagai CSV (satu sheet atau ZIP).
- **CSV ke Excel** (`/csv-ke-excel`): susun CSV atau TXT berpemisah menjadi XLSX dengan angka tetap numerik.
- **Teks ke Word** (`/teks-ke-word`): tulis atau tempel teks, atau muat TXT, lalu simpan sebagai DOCX dengan judul dan daftar.
- **CSV ke JSON** (`/csv-ke-json`): ubah CSV menjadi array of objects atau array of arrays, dengan pratinjau JSON.
- **Excel ke PDF** (`/excel-ke-pdf`): ubah workbook XLSX jadi PDF dengan pilihan sheet, kertas A4/F4/Letter, orientasi, skala kolom, dan nomor halaman.
- **Excel ke JSON** (`/excel-ke-json`): ubah sheet XLSX jadi array of objects atau array of arrays, dengan baris judul opsional dan pratinjau JSON.
- **JSON ke CSV** (`/json-ke-csv`): ubah JSON (array objek, array baris, objek tunggal, daftar nilai) jadi CSV dengan perataan objek bertingkat dan pemisah pilihan.

### Gambar

- **Kompres Gambar** (`/kompres-gambar`): target ukuran, dimensi maksimum, dan format keluaran.
- **Konversi Gambar** (`/konversi-gambar`): ubah JPG, PNG, dan WebP secara batch.
- **Ubah Ukuran** (`/ubah-ukuran-gambar`): atur sisi terpanjang dengan rasio tetap.
- **Putar Gambar** (`/putar-gambar`): putar 90, 180, atau 270 derajat dan balik horizontal/vertikal secara batch.
- **Pangkas Gambar** (`/pangkas-gambar`): potong ke rasio 1:1, 16:9, atau bebas dengan zoom dan posisi.
- **QR Code** (`/qr-code`): buat QR code dari tautan atau teks dengan pratinjau langsung, unduh PNG atau SVG.
- **Pas Foto** (`/pas-foto`): potong ke 2x3, 3x4, atau 4x6 cm pada 300 DPI.
- **Hapus Metadata Foto** (`/hapus-metadata-foto`): periksa EXIF, GPS, XMP, komentar, dan profil warna, lalu unduh foto bersih tanpa metadata.
- **Pembaca QR** (`/scan-qr`): baca isi QR code dari gambar JPG, PNG, atau WebP secara offline; salin teks, unduh `.txt`, atau buka tautan http/https.
- **Pembuat Twibbon** (`/pembuat-twibbon`): pasang foto ke bingkai bawaan atau PNG transparan sendiri; atur posisi, zoom, rotasi, latar transparan, format, dan ukuran kanvas.
- **Kolase & Photostrip Foto** (`/kolase-foto`): susun sampai 16 foto dalam grid atau photostrip dengan tema, pola, latar, bingkai, penyesuaian posisi tiap foto, serta judul, nama, dan tanggal.
- **Pembuat GIF dari Gambar** (`/gambar-ke-gif`): gabungkan sampai 50 gambar jadi GIF beranimasi; atur urutan, durasi tiap frame, ukuran, latar, jumlah warna, dan pengulangan dengan pratinjau langsung.
- **Kartu Ucapan & Kutipan** (`/kartu-ucapan`): buat kartu ucapan atau kutipan dengan tema, pola, bingkai, foto latar, pilihan font, ukuran teks, dan rasio kartu.
- **Watermark Gambar** (`/watermark-gambar`): tempel watermark teks atau logo pada satu atau banyak gambar sekaligus, dengan posisi, rotasi, garis tepi, bayangan, pola ubin, serta keluaran PNG, JPG, atau WebP.

### Utilitas

- **Rapikan Teks** (`/rapikan-teks`): hapus baris duplikat dan kosong, rapatkan spasi, buang karakter tak terlihat, dan urutkan baris.
- **Bandingkan Teks** (`/bandingkan-teks`): lihat perbedaan dua teks per baris atau per kata dengan penanda tambahan dan penghapusan.
- **Kalkulator Tanggal** (`/kalkulator-tanggal`): hitung selisih dua tanggal, tambah/kurang hari, minggu, bulan, tahun, dan hitung usia.
- **Kalkulator Diskon** (`/kalkulator-diskon`): hitung harga setelah diskon, diskon bertumpuk, dan pajak lengkap dengan rincian hemat.
- **Kalkulator BMI** (`/kalkulator-bmi`): hitung indeks massa tubuh, kategori dewasa WHO, dan rentang berat sehat.

### Karier & dokumen

- **Pembuat Tanda Tangan** (`/tanda-tangan`): gambar, ketik, atau unggah tanda tangan, lalu unduh PNG transparan.
- **Pembuat CV** (`/buat-cv`): isi data diri, pengalaman, pendidikan, keahlian, bahasa, dan sertifikasi; pilih template, warna aksen, ukuran kertas, margin, kerapatan, serta ukuran huruf; hasilnya PDF siap kirim.

## Stack

- Vite 7, React 19, TypeScript strict
- Tailwind CSS 4 dengan token warna dan font di `src/index.css`
- React Router 7 dengan lazy route per alat
- `pdfjs-dist` untuk membaca dan merender PDF
- `pdf-lib` untuk menulis PDF baru
- `jszip` untuk hasil batch dan membaca/menulis paket XLSX
- `jsqr` untuk membaca QR code dari gambar
- `qrcode` untuk membuat QR code PNG dan SVG
- `gifenc` untuk menyusun GIF beranimasi di browser
- `lucide-react` untuk ikon
- `@fontsource/*` untuk font kursif tanda tangan dan font kreatif yang di-host sendiri
- `vite-plugin-pwa` untuk manifest dan service worker

## Menjalankan

```bash
npm install
npm run dev        # server pengembangan
npm run typecheck  # cek TypeScript
npm run lint       # ESLint
npm run build      # build produksi + PWA
npm run preview    # cek hasil build
```

Build produksi menghasilkan `dist/`, `dist/sw.js`, dan precache Workbox. PWA hanya aktif pada hasil build, bukan server pengembangan.

## Struktur

```
src/
  components/
    files/      Dropzone, FileList, thumbnail, size delta
    layout/     Header, Footer, PageShell, skip link, PWA prompt
    tools/      ToolPage, ToolWorkbench, ResultCard, progress, FAQ
    ui/         Button, Field, Alert, Badge, ProgressBar
  content/      definisi alat, terjemahan EN, copy, SEO, schema
  contexts/     ThemeContext (Terang/Gelap/Sistem) dan LocaleContext (id/en)
  features/     satu folder per alat dan halaman legal
  hooks/        useJob, useFilePicker, usePdfThumbs, useResultReveal, useStoredState
  lib/
    doc/        parser & penulis OOXML: DOCX, PPTX, XLSX, CSV, teks ke DOCX
    errors/     katalog error dan pemetaan exception
    files/      pembentukan source file
    format/     byte, nama file, angka
    fs/         unduhan, share, ZIP
    i18n/       store bahasa aktif dan helper terjemahan non-React
    image/      decode, encode, resize, putar, crop pas foto, avatar bulat, hapus latar (cutout.ts),
                kreatif (creative, twibbon, kolase, GIF, kartu ucapan, watermark)
    pdf/        pdfjs, pdf-lib, kompresi, susun/pangkas/edit halaman,
                transparansi, ratakan, metadata, hitam putih, bandingkan,
                teks ke PDF, mesin CV (resume)
    seo/        metadata dan JSON-LD
    signature/  render kanvas tanda tangan dan ekspor PNG
    theme/      transisi tema View Transitions
    utility/    hitungan tanggal, diskon, BMI, rapikan teks, perbandingan teks
    validation/ batas perangkat, tipe file, rentang halaman
```

## Batas

Batas mengikuti perangkat dan memori yang tersedia:

- PDF: 100 MB dan 500 halaman di desktop, 50 MB dan 200 halaman di perangkat mobile.
- Gambar: 25 MB per file, maksimal 50 file, total 200 MB per batch.
- PDF terkunci kata sandi harus dibuka di aplikasi lain sebelum diproses.
- PDF hasil scan tanpa lapisan teks tidak bisa diekstrak. Utilo tidak menjalankan OCR.
- Kompresi memakai rasterisasi opsional. Mode teks mempertahankan teks tetapi pengurangan ukuran biasanya lebih kecil.
- PDF Hitam Putih merender ulang halaman sebagai gambar, jadi lapisan teks ikut hilang pada hasil.
- Perbandingan PDF memakai thumbnail beresolusi rendah untuk bagian visual; perubahan sangat kecil mungkin hanya terlihat di perbandingan teks.
- Pembuat CV: maksimal 6 pengalaman, 4 pendidikan, 4 bahasa, dan 4 sertifikasi. Foto profil dipotong bulat dan diperkecil ke 480 px sebelum disimpan sebagai draf.
- Office: hanya format modern `.docx`, `.pptx`, `.xlsx`, dan `.json` (format lama `.doc`, `.ppt`, `.xls` belum didukung). DOCX ke PDF memakai font standar sehingga ukuran dan spasi bisa berbeda tipis; gambar dan grafik tidak ikut digambar. Potong Halaman Word bekerja dalam dua tahap dan hasil akhirnya PDF, bukan DOCX. Excel ke PDF/JSON dan Excel ke CSV memakai nilai terakhir yang tersimpan untuk sel rumus.
- Teks: Rapikan Teks menerima sampai 100.000 karakter; Bandingkan Teks sampai 200.000 karakter gabungan dan 12.000 potongan perbandingan.
- JSON ke CSV: teks JSON dibatasi sekitar 8 juta karakter; JSON harus berupa array atau objek.
- Gambar: Hapus Metadata Foto memproses satu foto sampai 25 MB dan menulis ulang gambar (JPG kualitas 92%, WebP 95%, PNG tanpa profil warna) sehingga kualitas visual sedikit berubah. Pembaca QR memproses satu gambar sampai 25 MB dan hanya membaca QR code, bukan barcode satu dimensi; gambar buram atau terpotong bisa gagal terbaca.
- Kreatif: Twibbon memakai satu foto dan opsional satu bingkai PNG; Kolase memuat maksimal 16 foto dengan grid 1–8 kolom/baris (maksimal 16 sel) dan kanvas 256–4096 px; GIF memuat sampai 50 frame, durasi 20–10.000 ms per frame, serta sisi 32–1600 px; Kartu Ucapan menerima kanvas 256–4096 px per sisi; Watermark memproses sampai 50 gambar sekali jalan (total 200 MB) dan hasil batch dikemas sebagai ZIP.
- Kreatif: font (Instrument Sans, Instrument Serif, IBM Plex Mono, Dancing Script, Great Vibes, Pacifico, Sacramento, Satisfy) ikut dibundel sehingga hasil konsisten offline. GIF memakai palet 64/128/256 warna; kecepatan putar bisa sedikit berbeda antar penampil GIF. Watermark dengan format Asli mempertahankan format masukan, sedangkan PNG tanpa kompresi lossy dan JPG/WebP memakai pengaturan kualitas.

## Privasi

Tidak ada endpoint unggah, analytics pihak ketiga, atau cookie pelacakan. Berkas yang kamu pilih dibaca langsung oleh halaman alat, dan hasilnya hanya ada di memori tab sampai kamu mengunduhnya.

Beberapa data memang ditulis ke `localStorage` dengan awalan `utilo:`: preferensi seperti tema, bahasa, dan pilihan terakhir tiap alat; draf CV beserta foto profilnya; serta teks tanda tangan. Draf CV bisa dihapus lewat tombol Hapus draf di halaman Pembuat CV, dan seluruhnya bisa dihapus lewat pengaturan situs. Service worker hanya menyimpan aset aplikasi.

Font kursif untuk Pembuat Tanda Tangan dan font kreatif untuk Twibbon, Kolase, Kartu Ucapan, serta Watermark ikut dibundel bersama aplikasi (`@fontsource`), jadi halaman alat tidak memuat font, skrip, atau apa pun dari domain lain.

Semua nama unduhan diberi akhiran `-utilo` sebelum ekstensi lewat `providerName()` di `src/lib/format/names.ts`. Penanda ini hanya menyentuh nama berkas, bukan isi berkas: halaman PDF, gambar, dan teks di dalamnya tetap bersih.

Penjelasan lengkap ada di `/privasi` dan `/syarat`.

## Deployment

Konfigurasi `vercel.json` menangani rewrite SPA, redirect alias, dan header keamanan. Build command `npm run build`, output `dist`. Untuk domain lain, set `VITE_SITE_URL` agar metadata memakai alamat yang benar, lalu sesuaikan juga `public/sitemap.xml` dan `public/robots.txt` karena keduanya berkas statis.

## Pengujian

Skrip QA manual ada di `.screens/`:

```bash
node .screens/flows.mjs             # alur fungsional semua alat
node .screens/a11y.mjs              # axe, keyboard, fokus rute, offline
node .screens/check.mjs             # screenshot dan cek overflow 320-1440
node .screens/verify-cv.mjs         # pemeriksaan khusus Pembuat CV
node .screens/verify-signature.mjs  # pemeriksaan khusus Pembuat Tanda Tangan
node .screens/verify-office.mjs     # pemeriksaan khusus alat Office dan pencarian/filter beranda
node .screens/verify-tools.mjs      # pemeriksaan 10 alat baru: Excel, JSON, teks, metadata, QR, kalkulator
node .screens/verify-creative.mjs   # pemeriksaan 5 alat kreatif: Twibbon, Kolase, GIF, Kartu Ucapan, Watermark
node .screens/cv-variants.mjs       # tulis ketiga template CV jadi PDF
node .screens/pdf-pages.mjs .screens/downloads/cv-test.pdf  # teks per halaman PDF
node .screens/pdf-view.mjs .screens/downloads/cv-test.pdf .screens/cv-pdf-a4.png  # render PDF CV jadi gambar
```

Jalankan `npm run preview -- --port 4174` lebih dulu. Skrip memakai `BASE_URL` jika port berbeda.
