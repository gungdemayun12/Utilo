# Decisions

Catatan keputusan teknis Utilo. Setiap keputusan menyebut alasan dan dampaknya.

## D-001: Lokasi project

- **Keputusan:** project dibuat di `C:\Users\ASUS\utilo`, bukan langsung di `C:\Users\ASUS`.
- **Alasan:** root home sudah berisi banyak folder konfigurasi dan project lain. Menaruh `node_modules`, `package.json`, dan `src` di sana akan mengotori profil pengguna.
- **Dampak:** semua perintah dijalankan dari `C:\Users\ASUS\utilo`.

## D-002: Vite 7, bukan Vite 8

- **Keputusan:** Vite dipin ke `7.3.8`.
- **Alasan:** PRD menetapkan Vite 7. Versi terbaru di registry adalah 8.4.3.
- **Alternatif yang ditolak:** Vite 8 dengan `@vitejs/plugin-react` 6.3.1.
- **Dampak:** jika nanti naik ke Vite 8, plugin React juga harus naik dan seluruh build diuji ulang.

## D-003: pdfjs-dist 4.10.38

- **Keputusan:** `pdfjs-dist` dipin ke `4.10.38`.
- **Alasan:** PRD menyebut versi 4.10 atau versi stabil yang kompatibel. Versi terbaru di registry adalah 6.5.438 dan belum diuji dengan pipeline di PRD.
- **Dampak:** API worker mengikuti jalur `pdfjs-dist/build/pdf.worker.mjs` versi 4.

## D-XXX: Pisahkan alat Ganti Latar dari Pas Foto

- **Keputusan:** fitur hapus latar dan ganti warna dipindahkan dari `/pas-foto` ke alat mandiri `/ganti-latar`. Pas Foto kembali ke alur crop/resize-only.
- **Alasan:**
  - Latar belakang adalah masalah tersendiri yang berdiri sendiri; pengguna tidak selalu membutuhkan ukuran pas foto.
  - Alur upload → auto-scan → auto-cutout → pilih warna lebih cocok sebagai alat khusus daripada opsi tambahan di dalam pembuat pas foto.
  - Memisahkannya menjaga tanggung jawab halaman Pas Foto tetap sederhana (crop + resize) dan memungkinkan Ganti Latar punya kontrol lebih kaya (ukuran asli, transparan, format PNG/JPG).
- **Alternatif yang ditolak:** menyatukan hapus latar di dalam Pas Foto. Ternyata membuat UI menjadi penuh dan membingungkan karena ada dua tugas berbeda (crop pas foto vs. manipulasi latar) dalam satu alur.
- **Dampak:**
  - `drawPhotoCrop` kembali ke signature tanpa parameter warna latar.
  - `BackgroundReplacePage` baru menangani seluruh alur hapus latar.
  - `createBackgroundReplaceFile` di `cutout.ts` menerima `BackgroundReplaceOutput` untuk transparan, warna, atau rasio pas foto.
  - Pas Foto tidak lagi menyebut fitur hapus latar di salinan, FAQ, dan SEO.

## D-004: Font subset latin

- **Keputusan:** impor font memakai `latin-400.css`, `latin-500.css`, dan `latin-400.css` untuk mono.
- **Alasan:** impor default menarik semua subset, termasuk cyrillic dan vietnamese, dan menghasilkan 26 file font.
- **Dampak:** build hanya menghasilkan 8 file font dan CSS turun dari 9,95 kB menjadi 6,12 kB.

## D-005: Vitest 5

- **Keputusan:** `vitest` memakai `5.1.2`.
- **Alasan:** PRD menyebut Vitest 3, tetapi Vitest 5 mendukung Vite 6, 7, dan 8, sehingga aman dengan Vite 7.
- **Dampak:** perlu dicek ulang saat menulis unit test pertama.

## D-006: Vulnerabilitas npm audit

- **Keputusan:** 3 moderate dari `glob` dan `minimatch` di `workbox-build` dibiarkan sementara.
- **Alasan:** `npm audit --omit=dev` menghasilkan 0 vulnerabilitas. Paket itu hanya dipakai saat build PWA, bukan saat runtime pengguna.
- **Dampak:** evaluasi ulang saat M7 (PWA) atau saat `workbox-build` merilis perbaikan.

## D-007: Registry alat sebagai sumber tunggal

- **Keputusan:** semua alat didefinisikan di `src/content/tools.ts` dengan id, rute, nama, deskripsi, ikon, kategori, dan metadata SEO.
- **Alasan:** homepage, navigasi, halaman terkait, breadcrumb, sitemap, dan schema perlu daftar yang sama. Menduplikasi daftar di banyak file membuat alat baru mudah terlupa.
- **Dampak:** menambah alat berarti menambah satu entri registry, satu komponen halaman, satu rute di `App.tsx`, dan copy di `toolCopy.ts`.

## D-008: Halaman PDF ke gambar dibuat bersama

- **Keputusan:** PDF ke JPG dan PDF ke PNG memakai `src/features/pdf-to-image/PdfToImagePage.tsx`. `src/features/pdf-to-jpg/PdfToJpgPage.tsx` hanya mengekspor ulang.
- **Alasan:** keduanya berbagi unggah, pratinjau, rentang halaman, DPI, progres, dan ZIP. Perbedaan hanya format render dan kontrol kualitas.
- **Dampak:** perbaikan perilaku cukup dilakukan sekali. Rute lama tetap kompatibel.

## D-009: Copy tidak menonjolkan mekanisme browser

- **Keputusan:** teks pemasaran, badge, status, dan metadata tidak memakai frasa "di browser", "tanpa upload", "di perangkat", atau "lokal". Klaim diganti dengan manfaat yang bisa dirasakan: cepat, privat, tanpa akun, dan tanpa watermark.
- **Alasan:** pengguna mencari hasil, bukan arsitektur. Mekanisme pemrosesan tetap dijelaskan secara faktual di halaman Privasi dan Tentang.
- **Dampak:** klaim privasi tetap akurat, tetapi tidak menjadi identitas utama merek. Halaman legal tetap menyebut browser dan perangkat karena di situ detail teknis memang relevan.
- **Pembaruan 0.6.0:** sapuan kedua menuntaskan sisa frasa "di browser" dan "di halaman ini" di `toolCopy.ts`, `toolCopy.en.ts`, `tools.ts`, `tools.en.ts`, serta beberapa halaman alat. Penggantinya menyebut apa yang benar-benar terjadi ("tidak ada berkas yang diunggah", "tidak dikirim ke server", "dihapus saat tab ditutup"). Halaman Privasi ditulis ulang dengan urutan faktual: file yang dipilih, data yang tidak sampai ke server, yang tersimpan di perangkat, hasil proses, log hosting, analitik dan cookie, hak UU PDP, perubahan, dan kontak. Semua yang tersimpan di `localStorage` disebut satu per satu, termasuk draf CV dan teks tanda tangan, karena keduanya memuat data pribadi.

## D-010: Pemrosesan berat di main thread

- **Keputusan:** pemrosesan berjalan asinkron di main thread dengan `AbortController`, belum memakai `comlink` atau worker terpisah.
- **Alasan:** pipeline pdf.js dan pdf-lib sudah asinkron. Worker tambahan menambah kompleksitas dan batas transfer tanpa manfaat yang jelas untuk ukuran file yang didukung.
- **Dampak:** file sangat besar bisa membuat antarmuka tersendat. Tombol batal dan batas perangkat menjadi pengaman utama. Jika profiling menunjukkan masalah, worker bisa ditambahkan per alat.

## D-011: Strategi kompresi PDF

- **Keputusan:** mode raster merender halaman lewat pdf.js, mengompres ke JPEG, lalu menyusun ulang dengan pdf-lib. Mode teks menyimpan ulang dokumen lewat pdf-lib.
- **Alasan:** pdf-lib tidak bisa mengecilkan aliran gambar di dalam PDF secara langsung. Rasterisasi memberi pengurangan yang dapat diprediksi. Mode teks disediakan untuk dokumen yang harus tetap bisa dicari.
- **Dampak:** mode raster menghilangkan teks yang bisa dipilih dan bisa menurunkan ketajaman. Konsekuensi ini dijelaskan di halaman alat.

## D-012: Enkode gambar lewat canvas

- **Keputusan:** resize, konversi, kompresi, dan pas foto memakai canvas. JPG diberi latar putih, PNG dan WebP mempertahankan transparansi.
- **Alasan:** canvas tersedia di semua browser target dan menghasilkan file yang bisa langsung diunduh. JPG tidak mendukung alpha, sehingga latar putih mencegah warna hitam.
- **Dampak:** metadata EXIF tidak ikut tersimpan. Ini juga berarti lokasi dan model kamera terhapus saat gambar disimpan ulang.

## D-013: Batas mengikuti perangkat

- **Keputusan:** batas PDF 100 MB atau 500 halaman di desktop, 50 MB atau 200 halaman di mobile. Gambar 25 MB per file, 50 file, dan 200 MB per batch.
- **Alasan:** memori dan kemampuan decode berbeda antara ponsel dan desktop. Batas tunggal yang terlalu tinggi membuat ponsel kehabisan memori.
- **Dampak:** pengguna melihat batas yang berbeda tergantung perangkat. Copy batas hanya ditampilkan di layar kecil agar tidak membingungkan.

## D-014: Preferensi disimpan di localStorage

- **Keputusan:** pilihan seperti target ukuran, DPI, format, dan kualitas disimpan dengan awalan `utilo:`. Nama file dan isi dokumen tidak disimpan.
- **Alasan:** pengguna sering memakai alat yang sama berulang kali dan tidak perlu mengatur ulang. Data ini tetap di perangkat dan mudah dihapus.
- **Dampak:** preferensi bisa berbeda antar browser dan hilang saat data situs dibersihkan. Halaman Privasi menjelaskan cara menghapusnya.

## D-015: PWA memakai autoUpdate

- **Keputusan:** `vite-plugin-pwa` memakai `registerType: "autoUpdate"` dan Workbox `generateSW` dengan fallback navigasi SPA.
- **Alasan:** alat dokumen tidak punya state server, sehingga pembaruan bisa langsung diterapkan. Fallback diperlukan agar rute seperti `/putar-pdf` tetap terbuka saat offline.
- **Dampak:** service worker hanya aktif pada build produksi. Aset aplikasi di-cache, tetapi dokumen pengguna tidak pernah masuk cache.

## D-016: Alias rute dipertahankan

- **Keputusan:** rute lama dan rute berbahasa Inggris dialihkan dengan `Navigate replace`, misalnya `/rotate-pdf` ke `/putar-pdf` dan `/pdf-to-jpg` ke `/pdf-ke-jpg`.
- **Alasan:** tautan lama, bookmark, dan hasil pencarian tidak boleh berakhir di 404 setelah rute Bahasa Indonesia diperkenalkan.
- **Dampak:** daftar rute di `App.tsx` lebih panjang, tetapi tidak ada halaman duplikat yang perlu dirawat.

## D-017: Tidak ada OCR

- **Keputusan:** PDF ke Teks hanya membaca lapisan teks yang sudah ada. OCR tidak disertakan.
- **Alasan:** OCR membutuhkan model bahasa dan worker tambahan yang besar. Menjanjikan ekstraksi dari hasil scan tanpa OCR akan menyesatkan.
- **Dampak:** PDF hasil scan menghasilkan teks kosong dan pesan yang menjelaskan batas ini. Pengguna diarahkan ke alat lain jika membutuhkan OCR.

## D-018: Skrip QA disimpan di `.screens/`

- **Keputusan:** uji fungsional, axe, dan screenshot disimpan sebagai skrip Playwright di `.screens/`, bukan di folder test Vitest.
- **Alasan:** pengujian ini membutuhkan server preview, file contoh, dan browser sungguhan. Menjalankannya sebagai bagian dari `npm test` akan memperlambat alur unit test.
- **Dampak:** QA dijalankan manual setelah `npm run build` dan `npm run preview`. Skrip memakai `BASE_URL` agar port bisa diganti.

## D-019: Auto-scroll dan fokus hasil sekali lewat `useResultReveal`

- **Keputusan:** `ToolWorkbench` membungkus slot hasil dengan hook `useResultReveal` yang memanggil `scrollIntoView` (hanya saat `false -> true`) dan memfokuskan heading hasil (`h2[tabindex="-1"]`), dengan `scroll-mt-20 md:scroll-mt-24` serta dukungan `prefers-reduced-motion`.
- **Alasan:** pada layar kecil dan daftar opsi yang panjang, hasil proses muncul di bawah area tombol aksi sehingga pengguna bisa mengira proses belum selesai.
- **Dampak:** pengguliran hanya terjadi tepat saat hasil baru muncul, tidak berulang saat re-render, dan tetap mempertahankan posisi heading di bawah header sticky.

## D-020: Generator QR Code memakai paket `qrcode`

- **Keputusan:** pembuatan QR Code memakai pustaka `qrcode` untuk merender pratinjau kanvas, file PNG (256/512/1024 px), dan vektor SVG.
- **Alasan:** `qrcode` mendukung modul kanvas dan SVG tanpa dependensi server, menjaga ukuran bundle tetap kecil dan konsisten antara pratinjau serta unduhan.
- **Dampak:** kode QR dibuat di sisi klien untuk teks hingga 500 karakter sesuai pilihan tingkat koreksi galat (L, M, Q, H) dan margin.

## D-021: Pemetaan margin Pangkas PDF terhadap rotasi halaman

- **Keputusan:** `cropPdfPages` memakai margin persentase (0 hingga 40%, sisa minimal 10% x 10%), menyetel `CropBox` dan `MediaBox`, serta memetakan sisi atas/kanan/bawah/kiri melalui `mapCropToPageRotation` sesuai sudut rotasi halaman (0, 90, 180, 270).
- **Alasan:** halaman PDF hasil scan yang sudah diputar menyimpan sudut rotasi di metadata halaman sehingga koordinat box asli tidak searah dengan tampilan visual.
- **Dampak:** sisi yang dipotong di PDF hasil selalu sesuai dengan pratinjau visual meskipun dokumen memiliki halaman dengan orientasi campuran.

## D-022: Susun Halaman memakai tombol naik/turun alih-alih drag-and-drop

- **Keputusan:** `ReorderPagesPage` menggunakan daftar bernomor dengan tombol naik/turun per halaman, tombol "Balik urutan", dan "Urutan asli", bukan drag-and-drop pointer.
- **Alasan:** tombol naik/turun langsung dapat dioperasikan lewat keyboard, pembaca layar, dan layar sentuh sempit 320 px tanpa pustaka DnD tambahan.
- **Dampak:** halaman dapat dipindahkan secara deterministik dan lolos audit aksesibilitas tanpa hambatan interaksi sentuh atau fokus.

## D-023: Resolusi tema memakai atribut `data-theme` dan deteksi pre-paint

- **Keputusan:** tema (`light`, `dark`, `system`) disimpan di `localStorage` (`utilo:theme`, default `system`). Mode eksplisit memasang `data-theme="light"` atau `data-theme="dark"` pada `<html>`, sedangkan mode `system` menghapus atribut agar media query `@media (prefers-color-scheme: dark)` bekerja otomatis. Skrip inline di `index.html` menjalankan resolusi awal sebelum render pertama.
- **Alasan:** menghindari flash of unstyled content (FOUC) saat memuat halaman di mode gelap dan menjaga sinkronisasi langsung dengan preferensi sistem operasi.
- **Dampak:** setiap perubahan tema langsung memperbarui DOM, `theme-color`, dan CSS variable tanpa reload.

## D-024: Pemisahan token aksen solid untuk kontras WCAG AA di mode Gelap

- **Keputusan:** menambahkan `--color-accent-solid`, `--color-accent-solid-hover`, dan `--color-accent-solid-active` terpisah dari skala `--color-accent-500/600/700`.
- **Alasan:** dalam mode Gelap, `--color-accent-600` dinaikkan kecerahannya (`#57BD90`) agar teks tautan/ikon lulus kontras di atas latar `#131210`/`#1C1B18`, tetapi warna terang tersebut akan gagal kontras jika dipakai sebagai latar tombol berteks putih.
- **Dampak:** tombol utama tetap memakai latar hijau gelap (`#237854`, rasio >= 5.47:1 terhadap teks putih) sedangkan teks aksen dan badge memakai nada cerah yang terbaca jelas di mode Gelap.

## D-025: Transisi tema geometris via `document.startViewTransition` dan `flushSync`

- **Keputusan:** perubahan tema yang mengubah hasil resolusi terang/gelap dibungkus `playThemeTransition` dengan `flushSync`, menganimasikan `::view-transition-new(root)` menggunakan 5 pola poligon `clip-path` non-berulang (520 ms, 10 langkah), dan dilewati jika `prefers-reduced-motion: reduce` aktif atau browser belum mendukung View Transitions.
- **Alasan:** memberikan umpan balik visual yang terstruktur saat berpindah tema tanpa dependensi animasi pihak ketiga dan tetap menghormati preferensi aksesibilitas gerak.
- **Dampak:** perpindahan antar mode yang hasil akhirnya sama (misalnya `system` ke `light` saat OS sedang terang) tidak memicu animasi yang tidak perlu.

## D-026: Store bahasa `id`/`en` bersama untuk React dan modul `lib/`

- **Keputusan:** bahasa aktif (`id` default, `en` opsional, disimpan di `localStorage` `utilo:lang` dan dapat diinisialisasi lewat `?lang=id|en`) dikelola di `src/lib/i18n/locale.ts` dengan pembungkus React `LocaleProvider`/`useLocale`, sementara fungsi murni di `src/lib/` dan `src/hooks/` memanggil `getActiveLocale()` dan `tPick()`.
- **Alasan:** formatter angka, pesan error `AppError`/`mapError`, dan label progres pemrosesan PDF/gambar berjalan di luar pohon komponen React sehingga tidak bisa langsung membaca React Context.
- **Dampak:** seluruh antarmuka, SEO, copy alat, dan status pemrosesan berganti bahasa seketika tanpa menggandakan rute URL.

## D-027: Akhiran `-utilo` pada nama unduhan, bukan cap di dokumen

- **Keputusan:** semua unduhan diberi penanda nama berkas lewat `providerName()` di `src/lib/format/names.ts`. Fungsi ini menambahkan akhiran `-utilo` sebelum ekstensi, idempoten (nama yang sudah berakhiran `-utilo` tidak ditandai ulang), dan memotong batang nama lebih dulu (`120 - stamp - extension`) supaya akhiran tidak pernah ikut terpotong oleh batas 120 karakter `sanitizeFileName`. Penanda dipasang di `downloadBlob`/`shareBlob` serta nama hasil QR Code dan PDF ke Teks.
- **Alasan:** nama berkas adalah tempat paling aman untuk menandai hasil tanpa mengubah isi dokumen. Halaman PDF, gambar, dan teks di dalamnya tetap bersih jadi sama persis dengan aslinya.
- **Alternatif yang ditolak:** menaruh watermark di dalam halaman (merusak dokumen), atau mengubah nama entri di dalam ZIP (membuat nama entri jadi tidak sewajarnya). Untuk ZIP, penanda dipasang pada nama berkas arsipnya, entri di dalam tetap nama asli.
- **Dampak:** `sanitizeFileName` tetap menjadi satu-satunya normalizer; `providerName` bertingkat di atasnya. Unduhan tunggal, unduh semua, share, QR Code PNG/SVG, dan PDF ke Teks semuanya menampilkan nama berkas yang sama.

## D-028: Ratakan PDF punya dua mode (isian formulir dan penuh)

- **Keputusan:** `flattenPdf` menerima `mode: "forms" | "full"`. Mode `forms` hanya memanggil `form.flatten({ updateFieldAppearances: true })`. Mode `full` juga menjalankan `stripNonFormAnnotations` dan `removePageTransparency` dari `src/lib/pdf/transparency.ts`, yang menyapa langsung `PDFDict`/`PDFName`/`PDFNumber` karena pdf-lib tidak punya API untuk membaca `ExtGState`.
- **Alasan:** sebagian pengguna hanya ingin mengunci formulir dan tetap membutuhkan tautan serta komentar. Pengguna lain butuh hasil yang tampil sama di printer dan portal ketat. Memisahkan keduanya menghindari kejutan.
- **Dampak:** pesan peringatan mode penuh menjelaskan dampaknya secara permanen. `stripNonFormAnnotations` mempertahankan `Widget` (supaya flatten tidak merusak isian yang sudah benar) dan hanya membuang anotasi lain seperti tautan dan komentar.

## D-029: PDF Hitam Putih merender ulang halaman, bukan mengubah warna asli

- **Keputusan:** `convertPdfToGrayscale` merender tiap halaman ke kanvas pada pilihan 150/200/300 DPI, menormalkan piksel dengan luma Rec. 601 (`0.299 R + 0.587 G + 0.114 B`), memakai ambang keras 150 untuk nada `high-contrast`, lalu menanam hasilnya sebagai JPEG/PNG ke halaman baru berukuran sama.
- **Alasan:** mengubah cepat ruang warna PDF (DeviceRGB ke DeviceGray) tidak bisa dilakukan dengan pdf-lib, sedangkan render ke kanvas menghasilkan keluaran yang dijamin tampil sama di semua penampil dan memprioritaskan hasil baca cetak.
- **Alternatif yang ditolak:** mengedit operator warna di content stream langsung (rentan rusak pada PDF yang kompleks dan butuh parser lengkap), atau menambahkan filter warna (tidak mengubah ukuran dan tetap menyimpan warna asli di berkas).
- **Dampak:** lapisan teks hilang karena hasilnya berupa gambar; hal ini dinyatakan jelas di catatan hasil dan di FAQ. `keepTextLayer` disiapkan di tipe opsi tetapi belum dipakai.

## D-030: Perbandingan PDF memakai bitmap grid 8x8 plus jarak teks

- **Keputusan:** `comparePdfs` merender tiap halaman ke thumbnail sekitar 220 px, menghitung selisih luma (`PIXEL_THRESHOLD = 28`) per piksel, mengelompokkannya ke grid 8x8 untuk menemukan area yang paling berbeda, lalu membandingkan teks per halaman dengan jarak Levenshtein (teks di atas 4000 karakter dipotong jadi kepala, tengah, dan ekor agar tetap terukur).
- **Alasan:** perbandingan visual memberi hasil cepat dan tahan terhadap perbedaan rendering, sementara perbandingan teks menangkap perubahan kecil seperti satu tanda baca yang mungkin lolos dari bitmap. Keduanya saling melengkapi.
- **Dampak:** kesimpulan `same` mensyaratkan selisih piksel nol dan kemiripan teks di atas 0,999. Perbedaan jumlah halaman ditandai `added` atau `removed`. Hasil perbandingan tidak menghasilkan berkas unduhan karena hanya berupa laporan di halaman.

## D-031: Metadata PDF dibaca lewat getter pdf-lib, bukan `getInfoDict`

- **Keputusan:** `readPdfMetadata` menggunakan `getTitle()`, `getAuthor()`, `getSubject()`, `getKeywords()`, `getCreator()`, `getProducer()`, `getCreationDate()`, `getModificationDate()`. Penulisan memakai pasangan setter-nya, dan `strip` mengosongkan keenam field lalu menyetel kedua tanggal ke `new Date(0)`. Tanggal ditampilkan sebagai `YYYY-MM-DD HH:MM` dengan tanggal nol menjadi kosong.
- **Alasan:** `getInfoDict()` bersifat private di tipings pdf-lib. Getter publik sudah mendekode `PDFString` dan `PDFHexString` ke teks sehingga kode kita tidak perlu menangani encoding PDF sendiri.
- **Dampak:** PDF terenkripsi ditolak dengan `UTI-003`. Kata kunci dipecah pada koma, titik koma, atau baris baru. Pencarian tanggal hanya membaca bagian `YYYYMMDDHHMM` dari string `D:...`, sisanya dibiarkan.

## D-032: Teks ke PDF memakai StandardFonts dan sanitasi WinAnsi

- **Keputusan:** `textToPdf` memakai `StandardFonts` Helvetica, Times Roman, atau Courier (sans/serif/mono), membungkus baris dengan `font.widthOfTextAtSize`, dan melewatkan seluruh teks lewat `sanitizeForWinAnsi`. Karakter di luar WinAnsi yang punya padanan umum (tanda kutip melengkung, en/em dash, elipsis, panah) diganti; sisanya dihitung sebagai `replacedCharacters` dan dilaporkan di catatan hasil.
- **Alasan:** StandardFonts hanya mendukung Windows-1252. Menyematkan font Unicode berarti memuat berkas TTF tambahan dan menambah ukuran bundle. Untuk teks biasa, penggantian sederhana sudah cukup.
- **Dampak:** emoji dan aksara non-Latin tidak muncul di hasil, tetapi tidak membuat proses gagal. Batas teks 200.000 karakter diterapkan di halaman. Pembungkusan baris memotong kata yang lebih panjang dari lebar halaman per karakter agar tidak pernah keluar margin.

## D-033: Katalog alat beranda dipecah menjadi tiga grup

- **Keputusan:** daftar 27 alat di `HomePage.tsx` dibagi tiga grup lewat dua set id: `PDF_EDIT_IDS` (Ubah dan sunting), `PDF_CONVERT_IDS` (Konversi PDF), dan sisanya kategori gambar. `ToolGroup` menerima `subtitle` opsional untuk label grup pertama.
- **Alasan:** dengan 27 kartu dalam tiga kolom, satu daftar tunggal menjadi terlalu panjang untuk dipindai. Memecah per jenis pekerjaan membuat pengguna langsung menuju grup yang benar.
- **Dampak:** grup PDF juga mengambil kartu unggulan (Kompres PDF). Semua kartu tetap `sm:grid-cols-2 lg:grid-cols-3` supaya kolom konsisten di tablet dan desktop. Daftar `capabilities` di bagian produk ikut diperluas menjadi 8 butir per bahasa.

## D-034: Rute bahasa Indonesia dan alias bahasa Inggris untuk delapan alat baru

- **Keputusan:** delapan alat baru mendapat rute bahasa Indonesia (`/bandingkan-pdf`, `/ratakan-pdf`, `/pdf-hitam-putih`, `/metadata-pdf`, `/teks-ke-pdf`, ditambah `/tanda-tangan-pdf`, `/sensor-pdf`, `/pangkas-gambar` yang sudah ada) dengan alias bahasa Inggris di `App.tsx` dan redirect di `vercel.json` (termasuk `/pdf-grayscale`, `/txt-to-pdf`). Entri sitemap untuk semua rute baru dan beberapa rute lama yang terlewat ditambahkan.
- **Alasan:** konsisten dengan penamaan rute bahasa Indonesia yang sudah ada dan menjaga tautan lama atau pencarian berbahasa Inggris tetap mendarat di halaman yang tepat.
- **Dampak:** `vercel.json`, `App.tsx`, dan `public/sitemap.xml` harus diperbarui bersamaan. Skrip QA (`.screens/check.mjs` dan `.screens/a11y.mjs`) menyimpan daftar rute sendiri sehingga juga ikut diperbarui.

## D-035: Kategori katalog keempat, Karier & dokumen

- **Keputusan:** `ToolCategory` mendapat anggota baru `"document"`. Pembuat Tanda Tangan dipindahkan dari `utility` ke `document`, dan Pembuat CV ditambahkan ke kategori yang sama. Beranda menampilkan grup keempat lewat daftar id `DOCUMENT_IDS`.
- **Alasan:** dua alat ini sama-sama menghasilkan dokumen pribadi untuk melamar kerja, bukan utilitas teks atau angka. Menempatkannya di `utility` membuat grup itu bercampur antara kalkulator dan pembuat dokumen.
- **Dampak:** urutan grup di beranda menjadi Ubah dan sunting, Konversi PDF, Gambar, lalu Karier & dokumen. `tools.ts`, `tools.en.ts`, `toolCopy.ts`, dan `toolCopy.en.ts` harus memakai kategori baru itu agar filter dan schema tetap konsisten.

## D-036: Mesin CV sendiri di `src/lib/pdf/resume.ts`

- **Keputusan:** CV disusun dengan pdf-lib dan metrik teks sendiri: tinggi baris, pembungkusan kata, batas lebar kolom, penanda pindah halaman, tiga template (`modern`, `klasik`, `ringkas`), empat aksen, kerapatan, margin, ukuran kertas (A4, F4, Letter), ukuran huruf 9,5-11 pt, serta bagian yang bisa dimatikan.
- **Alasan:** tata letak CV harus deterministik dan tidak bergantung pada mesin render HTML ke PDF. Dengan metrik sendiri, jumlah halaman dan posisi pindah halaman bisa dihitung sebelum menggambar, sehingga pratinjau dan hasil PDF memakai angka yang sama.
- **Dampak:** `resume.ts` mengekspor tipe `ResumeData`, `ResumeStyle`, dan batas isi (6 pengalaman, 4 pendidikan, 4 bahasa, 4 sertifikasi). Teks dibersihkan lewat `sanitizeForWinAnsi`, dan bullet digambar sebagai lingkaran karena `•` dipetakan ke `-`. Template `klasik` memakai Times Roman, `modern` dan `ringkas` memakai Helvetica.

## D-037: Pratinjau CV memakai satuan `cqw`

- **Keputusan:** `CvPreview.tsx` membungkus lembar CV dalam container query dan menghitung semua ukuran dalam `cqw` dengan faktor `100 / pageWidth`. Garis batas halaman digambar dengan `repeating-linear-gradient` dan properti kustom `--page`.
- **Alasan:** pratinjau harus tampil seperti kertas pada lebar berapa pun tanpa JavaScript pengukur. Satuan `cqw` mengikuti lebar panel, jadi skala berubah mulus dari 320 px sampai 1440 px.
- **Dampak:** ukuran huruf, margin, dan jarak antarbagian di pratinjau selalu proporsional terhadap ukuran kertas yang dipilih, termasuk saat kertas diganti ke F4 atau Letter. Dialog perbesar memakai komponen yang sama pada lebar 794 px.

## D-038: Draf CV disimpan di `localStorage` dengan tombol hapus dua langkah

- **Keputusan:** isi formulir dan pengaturan disimpan otomatis di `utilo:cv:draft` lewat `useStoredState`. Foto profil dipotong bulat lalu diperkecil ke 480 px JPEG sebelum disimpan. Tombol **Hapus draf** meminta konfirmasi kedua ("Ya, hapus semua isian") sebelum menghapus.
- **Alasan:** CV diisi dalam banyak kolom dan tidak selesai sekali duduk, jadi kehilangan isian saat tab tertutup akan sangat mengganggu. Sebaliknya, draf berisi data pribadi, jadi penghapusan harus disengaja dan tidak bisa terjadi karena salah klik.
- **Dampak:** halaman Privasi menyebut draf CV sebagai data pribadi yang tersimpan di perangkat dan menjelaskan cara menghapusnya. Foto yang disimpan hanya versi 480 px, bukan berkas asli.

## D-039: Font kursif tanda tangan di-host sendiri

- **Keputusan:** lima font kursif dipasang sebagai paket `@fontsource` (Dancing Script, Great Vibes, Pacifico, Sacramento, Satisfy) dan diimpor dari `SignatureMakerPage.tsx` memakai subset `latin-*`. Blok Google Fonts di `index.html` dihapus. `renderTextSignature` menunggu `document.fonts.load` dan `document.fonts.ready` sebelum menggambar ke kanvas.
- **Alasan:** halaman alat tidak boleh memuat apa pun dari domain lain, dan kanvas diam-diam jatuh ke font cadangan bila font belum siap. Menunggu font selesai dimuat membuat hasil ekspor selalu memakai font kursif yang dipilih.
- **Dampak:** tidak ada request ke `fonts.googleapis.com` atau `fonts.gstatic.com`, dan halaman Privasi bisa menyatakan itu dengan jujur. `TEXT_FONTS` menyimpan nama keluarga polos, lalu CSS pratinjau menambahkan `cursive` sebagai cadangan.

## D-040: Dialog perbesar memakai elemen `<dialog>` native

- **Keputusan:** pratinjau CV bisa dibuka dalam dialog `<dialog>` dengan `showModal()`, tombol Tutup, dan klik latar untuk menutup. Dialog hanya ditampilkan pada `lg` ke atas karena di layar kecil pratinjau sudah selebar layar.
- **Alasan:** `<dialog>` native sudah menangani perangkap fokus, `Escape`, dan lapisan atas tanpa pustaka tambahan.
- **Dampak:** tombol Perbesar disembunyikan di bawah 1024 px, sehingga tidak ada kontrol yang membuka tampilan yang sama dengan yang sudah terlihat. Dialog memakai `max-h-[76vh]` agar lembar CV bisa digulir tanpa memotong bingkai.

## D-041: `Fieldset` menerima `className`

- **Keputusan:** komponen `Fieldset` di `src/components/ui/Field.tsx` menerima `className` opsional yang digabung ke `min-w-0`.
- **Alasan:** kontrol warna aksen CV berisi empat chip berlabel yang tidak muat di kolom 1/3 pada lebar 1024 px. Chip harus pindah ke baris penuh lewat `sm:col-span-2 lg:col-span-3`, dan itu butuh kelas pada `<fieldset>`.
- **Dampak:** grid pengaturan CV menjadi tiga kolom untuk pilihan lain, lalu satu baris penuh untuk aksen. Semua chip tetap satu baris pada 1024 px dan 1440 px.

## D-042: Hapus latar pakai algoritma piksel sendiri, bukan model AI

- **Keputusan:** latar foto dipisahkan oleh `src/lib/image/cutout.ts` dengan kromatisitas Lab (jarak di sumbu a/b saja) yang diambil dari empat sudut foto, flood fill dari seluruh tepi, pembersihan pita tipis di sambungan subjek (rambut ke dahi, leher ke kerah), lalu tepi lembut 2 px dan pembersihan warna. Tidak ada model atau wasm yang diunduh.
- **Alasan:** janji Utilo adalah nol request ke domain lain dan bisa jalan offline. Paket `@imgly/background-removal` versi 1.7.0 menyimpan `resources.json` kosong dan mengambil model `isnet_quint8` (42,3 MB) plus WASM onnxruntime (11,3 MB) dari `staticimgly.com` saat dipakai; paket data `@imgly/background-removal-data` berukuran 221 MB kalau di-host sendiri. Alternatif `@tensorflow-models/body-segmentation`, `@mediapipe/tasks-vision`, dan `onnxruntime-web` juga 33-150 MB. Semua itu melanggar janji offline dan membebani PWA.
- **Alternatif yang ditolak:** model AI via CDN (melanggar nol request); kuas manual hapus/pulihkan (belum diminta, dan menambah permukaan UX untuk diuji).
- **Dampak:** foto berlatar polos keluar bersih; latar ramai bisa menyisakan tepi. Halaman alat dan README menyebut keterbatasan itu dengan jujur. Penggeser toleransi memberi ruang koreksi tanpa kontrol manual. Data uji: `.screens/assets/wajah-latar-ramai.png` (latar krem bertekstur) dan `wajah-latar-biru.png` (latar biru).
