# Changelog

Semua perubahan penting pada Utilo dicatat di file ini.

## [0.9.0] - 2026-12-18

### Ditambahkan

- **Kunci PDF** (`/kunci-pdf`): beri password buka (wajib) dan password pemilik (opsional) dengan enkripsi **AES-256**, lengkap dengan indikator kekuatan password dan catatan bahwa password diproses di perangkat.
- **Hapus Password PDF** (`/buka-pdf`): masukkan password lalu unduh PDF tanpa proteksi.
- **Pembuat Invoice** (`/buat-invoice`): empat tata letak siap pakai (**Bersih**, **Tegas**, **Garis**, **Klasik**) yang ditampilkan sebagai kartu dengan sketsa tata letak, empat warna aksen (Tinta, Hijau, Biru, Marun), tiga ukuran kertas (A4, F4, Letter), pratinjau langsung yang mengikuti pilihan, panel Pengirim/Klien/Detail/Rincian/Pajak dan diskon/Catatan, draf tersimpan di `localStorage` (`utilo:invoice:draft`), serta dialog perbesar.
- **Tabel ke CSV** (`/tabel-ke-csv`): tempel data tabel, deteksi pemisah otomatis (Tab, Koma, Titik koma), opsi kutip semua sel, pratinjau tabel, lalu unduh atau salin CSV.
- Mesin dan halaman pendukung: `src/lib/pdf/invoice.ts`, `src/lib/pdf/protect.ts`, `src/lib/pdf/unlock.ts`, `src/features/lock-pdf/`, `src/features/unlock-pdf/`, `src/features/invoice/`, dan `src/features/table-to-csv/`, plus salinan ID/EN, SEO, route, redirect, dan entri sitemap.

### Diperbaiki

- **Hapus Password PDF** kini benar-benar menerima PDF terenkripsi. `buildPdfSource` diberi opsi `allowLocked` sehingga PDF terkunci tidak lagi ditolak sebelum pengguna sempat memasukkan password. Saat jumlah halaman belum terbaca, ringkasan menampilkan `-` dan bilah aksi memakai ukuran file.
- Kartu **Hapus Password PDF** kini muncul di beranda (id `unlock-pdf` ditambahkan ke grup PDF).
- Karakter em-dash yang rusak (`ā€”`) diperbaiki di `src/content/toolCopy.ts` dan `src/content/toolCopy.en.ts`.

### Catatan

- `npm run typecheck`, `npm run lint`, dan `npm run build` lulus.
- `.screens/verify-doc-tools.mjs` lulus 42/42 pemeriksaan: tautan beranda, Kunci PDF menghasilkan PDF terenkripsi, Hapus Password menolak password salah dan menghasilkan PDF tanpa enkripsi yang bisa dibuka, Invoice (4 tata letak, 4 aksen, 3 kertas, pratinjau, total `1.500.000`, judul PDF berisi nama usaha), Tabel ke CSV (deteksi Tab lalu keluaran berkoma), dan smoke PDF ke Word; nol error konsol.

## [0.8.0] - 2026-12-18

### Ditambahkan

- **Alat baru: Ganti Latar Foto** (`/ganti-latar`). Unggah foto, lalu pemindaian dan penghapusan latar berjalan otomatis. Setelah itu pengguna bisa memilih warna **Merah**, **Biru**, **Putih**, atau warna **kustom**, menyesuaikan **toleransi**, memilih **ukuran asli** atau salah satu ukuran pas foto (2x3, 3x4, 4x6 cm), dan mengunduh dalam format **PNG** (transparan atau berwarna) atau **JPG**. Proses sepenuhnya di perangkat; tidak ada model AI atau unggahan server.
- `BackgroundReplacePage` di `src/features/background-replace/` sebagai halaman mandiri untuk alur hapus-latar.
- Ekspor baru di `src/lib/image/cutout.ts`: `createBackgroundReplaceFile` dan tipe `BackgroundReplaceOutput` untuk menangani transparan, warna polos, maupun potongan langsung ke rasio pas foto.
- Penggeser **Toleransi latar** (0-100%) dan peringatan bila latar foto terlalu ramai untuk dipisahkan rapi.

### Diubah

- **Pas Foto** (`/pas-foto`) kembali fokus ke alur crop-only: pilih ukuran 2x3, 3x4, atau 4x6 cm, atur zoom dan posisi, lalu unduh JPG 300 DPI. Fitur hapus latar dan ganti warna tidak lagi ada di halaman ini.
- `drawPhotoCrop` di `src/lib/image/transform.ts` kembali ke signature tanpa parameter warna latar (selalu mengisi putih sebagai dasar cetak).
- Salinan Pas Foto (ID dan EN) diperbarui: deskripsi, langkah, batas, dan FAQ "Bisa mengganti latar?" kini menunjuk ke alat Ganti Latar Foto. Salinan, FAQ, dan SEO untuk alat baru **Ganti Latar Foto** ditambahkan di `src/content/toolCopy.ts`, `toolCopy.en.ts`, `tools.ts`, dan `tools.en.ts`.
- Route `/ganti-latar` didaftarkan di `src/App.tsx`, dengan redirect dari `/change-background`, `/remove-background`, dan `/ganti-background` di `vercel.json`, serta entri sitemap di `public/sitemap.xml`.

### Catatan

- `npm run typecheck`, `npm run lint`, dan `npm run build` lulus.
- `.screens/verify-cutout.mjs` lulus 15/15 pemeriksaan: indikator pemindaian muncul, latar asli hilang, warna latar berganti sesuai chip, warna kustom lewat input warna, wajah tetap utuh, ekspor JPG dengan latar merah, ekspor PNG transparan, latar biru juga terhapus, nol request pihak ketiga, tanpa error konsol.
- `.screens/flows.mjs` 78/78 alur (termasuk alur baru Ganti Latar), `.screens/verify-cv.mjs` 49/49, `.screens/verify-signature.mjs` 26/26, `.screens/a11y.mjs` dan `.screens/check.mjs` lulus.
- Foto uji: `.screens/assets/wajah-latar-ramai.png` dan `.screens/assets/wajah-latar-biru.png` (potret sintetis untuk menguji pemisahan latar).

## [0.6.0] - 2026-12-16

### Ditambahkan

- **Pembuat CV** (`/buat-cv`, alias `/cv`, `/resume`, `/buat-resume`): isi data diri, ringkasan, pengalaman, pendidikan, keahlian, bahasa, dan sertifikasi; atur template (Modern, Klasik, Ringkas), warna aksen (Hijau, Biru, Marun, Tinta), ukuran kertas (A4, F4, Letter), margin, kerapatan, ukuran huruf, serta bagian yang ditampilkan; lalu unduh PDF siap kirim. Pratinjau langsung mengikuti pengaturan dan diberi garis batas halaman, plus dialog pratinjau mendekati ukuran cetak.
- Mesin CV di `src/lib/pdf/resume.ts` (metrik baris, pemenggalan teks, penanganan pindah halaman, tiga template, aksen) dan `src/lib/image/avatar.ts` (potong foto profil bulat, perkecil ke 480 px).
- **Pembuat Tanda Tangan** (`/tanda-tangan`): gambar langsung di kanvas, ketik nama dengan lima font kursif, atau unggah foto tanda tangan; hasilnya PNG transparan dengan warna tinta dan ukuran keluaran yang bisa dipilih.
- Kategori katalog baru **Karier & dokumen** (`category: "document"`) berisi dua alat di atas, tampil sebagai grup keempat di beranda.
- Draf CV tersimpan otomatis di `localStorage` (`utilo:cv:draft`), dengan tombol **Hapus draf** dua langkah agar tidak terhapus karena salah tekan.
- Font kursif tanda tangan di-host sendiri lewat paket `@fontsource/dancing-script`, `great-vibes`, `pacifico`, `sacramento`, dan `satisfy`, sehingga halaman alat tidak memuat font, skrip, atau request apa pun dari domain lain.
- Hasil Pembuat Tanda Tangan kini berupa `<section>` berjudul (`#hasil-tanda-tangan`) seperti alat lain.

### Diubah

- **Halaman Privasi ditulis ulang** (ID dan EN) dengan bahasa yang lebih datar dan mudah diperiksa: apa yang terjadi pada file yang dipilih, apa yang tersimpan di perangkat (preferensi, draf CV, teks tanda tangan, cache PWA), log hosting, analitik dan cookie, hak menurut UU PDP, perubahan, dan kontak. Frasa "berjalan di browser" dan sejenisnya dihapus dari seluruh salinan alat, beranda, dan halaman legal.
- Grid pengaturan CV: kontrol warna aksen pindah ke baris penuh tersendiri agar keempat chip tidak terpotong di kolom 1/3 pada lebar 1024 px.
- Catatan privasi di bawah setiap halaman alat kini ikon dan teksnya sejajar di 320 px dan 390 px.
- Titik bullet pada pratinjau dan PDF CV disejajarkan dengan baris teksnya.

### Diperbaiki

- `Button` kini menerima ukuran `sm`, `Badge` menerima nada `danger`, dan beberapa import serta parameter yang tidak terpakai dibersihkan sehingga `typecheck` dan `lint` bersih kembali.
- Pola regex di `src/lib/utility/text.ts` di-escape dengan benar.
- Pratinjau gambar tanda tangan tidak lagi membuat object URL baru pada setiap render (`useMemo` plus pembersihan).
- Ekspor tanda tangan mode teks menunggu `document.fonts` selesai memuat sebelum menggambar ke kanvas, jadi hasilnya selalu memakai font kursif yang dipilih.

### Catatan

- `npm run typecheck`, `npm run lint` (0 error/warning), dan `npm run build` (precache PWA 116 entri) lulus.
- Uji fungsional `.screens/flows.mjs` lulus 76/76 alur, termasuk pembuatan PDF CV dan PNG tanda tangan.
- `.screens/verify-cv.mjs` lulus 46/46 pemeriksaan (template, aksen, bagian, ukuran kertas, draf, dialog perbesar, overflow 320-1440 px, mode Gelap, Bahasa Inggris).
- `.screens/verify-signature.mjs` lulus 26/26 pemeriksaan, termasuk font kursif yang benar-benar dimuat dan nol request pihak ketiga.
- Audit `.screens/a11y.mjs` lulus di seluruh 45 rute Terang dan 16 rute Gelap (0 pelanggaran Axe WCAG AA).
- Uji `.screens/check.mjs` lulus tanpa error konsol dan tanpa overflow horizontal pada 1440, 1024, 768, 390, dan 320 px.

## [0.5.0] - 2026-12-16

### Ditambahkan

- Penanda nama penyedia pada semua unduhan: `providerName()` di `src/lib/format/names.ts` menambahkan akhiran `-utilo` sebelum ekstensi (mis. `laporan.pdf` menjadi `laporan-utilo.pdf`). Berlaku untuk tombol unduh tunggal, unduh semua, share, QR Code PNG/SVG, dan PDF ke Teks TXT. Nama yang sudah berakhiran `-utilo` tidak ditandai ulang, dan batang nama dipotong lebih dulu agar akhiran tidak pernah terpotong oleh batas 120 karakter `sanitizeFileName`.
- Nama file hasil kini terlihat di halaman sebelum diunduh pada QR Code (PNG dan SVG) dan PDF ke Teks (TXT).
- 8 alat baru (total 27 alat):
  - **Tanda Tangan PDF** (`/tanda-tangan-pdf`): tempel gambar tanda tangan pada posisi dan ukuran pilihan.
  - **Sensor PDF** (`/sensor-pdf`): tutup area sensitif dengan blok hitam yang ikut tersimpan.
  - **Pangkas Gambar** (`/pangkas-gambar`): potong ke rasio 1:1, 16:9, atau bebas.
  - **Bandingkan PDF** (`/bandingkan-pdf`): bandingkan dua versi per halaman secara visual dan teks.
  - **Ratakan PDF** (`/ratakan-pdf`): jadikan isian formulir bagian dari halaman, dengan mode penuh yang juga menghapus anotasi dan transparansi.
  - **PDF Hitam Putih** (`/pdf-hitam-putih`): ubah halaman jadi abu-abu atau hitam putih kontras tinggi pada 150, 200, atau 300 DPI.
  - **Metadata PDF** (`/metadata-pdf`): lihat, ubah, atau hapus metadata PDF.
  - **Teks ke PDF** (`/teks-ke-pdf`): ubah teks tempelan atau TXT jadi PDF rapi pada A4, F4, atau Letter.
- Modul baru di `src/lib/pdf/`: `transparency.ts` (sapuan ExtGState dan anotasi non-formulir), `flatten.ts`, `metadata.ts`, `grayscale.ts`, `compare.ts`, `textToPdf.ts`.
- Katalog alat di beranda dipecah menjadi tiga grup (Ubah dan sunting, Konversi PDF, Gambar) lewat `PDF_EDIT_IDS` / `PDF_CONVERT_IDS` di `HomePage.tsx`, dengan subjudul pada `ToolGroup`.
- Halaman perbandingan PDF, daftar halaman, teks, dan peta area berubah (grid 8x8).

### Diperbaiki

- `shareBlob` kini menerjemahkan teks berbagi mengikuti bahasa aktif.
- `makeQrStem` memakai fallback `qr-code` (sebelumnya `utilo-qr`) sehingga akhiran `-utilo` tidak muncul dua kali.
- Rute alias baru di `src/App.tsx` dan `vercel.json` (`/compare-pdf`, `/flatten-pdf`, `/grayscale-pdf`, `/pdf-grayscale`, `/pdf-metadata`, `/text-to-pdf`, `/txt-to-pdf`) serta entri sitemap untuk semua alat yang sebelumnya terlewat.

### Catatan

- `npm run typecheck`, `npm run lint` (0 error/warning), dan `npm run build` (precache PWA 80 entri) lulus.
- Uji fungsional `.screens/flows.mjs` lulus 52/52 alur, termasuk pemeriksaan akhiran `-utilo` pada QR Code, Ratakan PDF, PDF Hitam Putih, Metadata PDF, Teks ke PDF, dan hasil Bandingkan PDF.
- Audit `.screens/a11y.mjs` lulus di seluruh 32 rute Terang dan 10 rute Gelap (0 pelanggaran Axe WCAG AA).
- Uji `.screens/check.mjs` lulus tanpa error konsol dan tanpa overflow horizontal pada viewport 1440 px dan 320 px.

## [0.4.0] - 2026-12-15

### Ditambahkan

- Dukungan tiga mode tema: **Terang**, **Gelap**, dan **Sistem** (`utilo:theme`, default `system`) dengan skrip deteksi pre-paint di `index.html` untuk mencegah FOUC dan sinkronisasi otomatis `<meta name="theme-color">`.
- Transisi tema geometris berbasis `document.startViewTransition` di `src/lib/theme/transition.ts` (`::view-transition-new(root)` / `::view-transition-old(root)` dengan 5 pola poligon bergantian, nonaktif saat `prefers-reduced-motion: reduce`).
- Pemisahan token aksen solid (`--color-accent-solid`, `--color-accent-solid-hover`, `--color-accent-solid-active`) di `src/index.css` agar tombol teks putih dan teks aksen sama-sama memenuhi kontras WCAG AA di mode Terang maupun Gelap.
- Dukungan dwibahasa penuh **Indonesia (`id`)** dan **Inggris (`en`)** (`utilo:lang`, `?lang=id|en`) lewat `src/lib/i18n/locale.ts`, `src/contexts/LocaleContext.tsx`, `src/content/tools.en.ts`, dan `src/content/toolCopy.en.ts`, mencakup seluruh 19 halaman alat, beranda, halaman legal, metadata SEO, pesan error, format angka/byte, serta label progres pemrosesan.
- Pengalih tema dan bahasa responsif di `Header.tsx` (tombol ringkas 44x44 px di layar kecil, kontrol tersegmentasi di `md+`) dan di `Footer.tsx`.

### Catatan

- `npm run typecheck`, `npm run lint` (0 error/warning), dan `npm run build` (precache PWA 67 entri) lulus.
- Uji fungsional `.screens/flows.mjs` lulus 40/40 alur (mencakup perpindahan tema Terang/Gelap/Sistem, View Transitions, persistensi reload, serta perpindahan bahasa `id`/`en`).
- Audit `.screens/a11y.mjs` lulus di seluruh 24 rute Terang dan 7 rute Gelap (0 pelanggaran Axe WCAG AA, skip link, fokus rute, tanpa request eksternal, offline reload).
- Uji `.screens/check.mjs` lulus tanpa error konsol dan tanpa overflow horizontal pada viewport 1440 px dan 320 px (termasuk sampel mode Gelap dan Bahasa Inggris).

## [0.3.0] - 2026-12-15

### Ditambahkan

- 4 alat baru (total 19 alat): Susun Halaman (`/susun-halaman-pdf`), Pangkas PDF (`/pangkas-pdf`), Putar Gambar (`/putar-gambar`), dan QR Code (`/qr-code`).
- Mesin `reorderPdfPages` dan `cropPdfPages` di `src/lib/pdf/edit.ts`, serta `rotateImageFile` di `src/lib/image/transform.ts`.
- Dependency `qrcode` untuk pratinjau kanvas langsung serta ekspor PNG (256, 512, 1024 px) dan SVG.
- Hook `useResultReveal` pada `ToolWorkbench` untuk menggulir ke bagian hasil dan memindahkan fokus ke heading hasil satu kali saat proses selesai (mematuhi `prefers-reduced-motion`).
- Rute alias bahasa Inggris dan redirect di `src/App.tsx` serta `vercel.json`, serta entri baru di `public/sitemap.xml`.

### Diperbaiki

- `cropPdfPages` kini memetakan margin pangkas berdasarkan rotasi halaman PDF (`mapCropToPageRotation`) untuk halaman berotasi 90, 180, atau 270 derajat.
- Pratinjau watermark di `WatermarkPdfPage` memakai skala `cqi` proporsional terhadap dimensi halaman agar sesuai hasil `WATERMARK_FRACTION`.
- Copy pada `reorder-pages` di `src/content/tools.ts` dan `src/content/toolCopy.ts` diselaraskan dengan antarmuka daftar naik/turun.

### Catatan

- `npm run typecheck`, `npm run lint`, dan `npm run build` lulus (precache PWA 67 entri).
- Uji fungsional `.screens/flows.mjs` lulus 33/33 alur, termasuk 4 alat baru dan verifikasi auto-scroll/fokus hasil.
- Audit `.screens/a11y.mjs` (Axe WCAG AA, skip link, fokus rute, tanpa request eksternal, offline reload) lulus di seluruh 24 rute tanpa pelanggaran.
- Uji `.screens/check.mjs` lulus tanpa error konsol dan tanpa overflow horizontal pada viewport 1440 px dan 320 px di 24 rute.

## [0.2.0] - 2026-12-15

### Ditambahkan

- 9 alat baru: Putar PDF, Hapus Halaman, Nomor Halaman, Watermark PDF, PDF ke Teks, PDF ke PNG, Konversi Gambar, Ubah Ukuran Gambar, dan Pas Foto.
- Halaman PDF ke JPG dan PDF ke PNG memakai satu implementasi bersama di `src/features/pdf-to-image`.
- Mesin edit PDF di `src/lib/pdf/edit.ts`: rotasi, hapus halaman, nomor halaman, watermark, dan ekstraksi teks.
- Mesin transformasi gambar di `src/lib/image/transform.ts`: resize, potong pas foto, dan preset 2x3, 3x4, 4x6.
- Homepage baru dengan kartu unggulan Kompres PDF, grid alat per kategori, ringkasan batas, dan FAQ.
- Sitemap memuat seluruh 15 rute alat.
- Shortcut PWA untuk Kompres PDF, Gabung PDF, PDF ke JPG, dan Pas Foto.
- Helper `uniqueFileName` untuk nama hasil batch yang tidak bertabrakan.

### Diubah

- Copy pemasaran tidak lagi menonjolkan mekanisme browser. Klaim difokuskan pada hasil: cepat, privat, tanpa akun, dan tanpa watermark.
- Badge alat berganti dari "Diproses di perangkat" menjadi "Tanpa watermark".
- Header memakai label "Privat" dan CTA "Kompres" pada layar kecil.
- Halaman Privasi, Tentang, dan Syarat disesuaikan dengan cakupan alat yang lebih luas.
- Metadata SEO, manifest, dan schema diperbarui untuk 15 alat.
- Batas ukuran dan pesan error memakai istilah "batas file" dan "batas halaman", bukan "batas di perangkat ini".

### Diperbaiki

- ID input rentang PDF ke JPG mengikuti pola `pdf-to-jpg-range` setelah halaman dijadikan komponen bersama.
- Fokus halaman dan pengumuman rute tetap berjalan pada semua rute baru.

### Catatan

- `npm run typecheck`, `npm run lint`, dan `npm run build` lulus.
- Uji fungsional 26 alur lulus, termasuk 9 alat baru.
- Axe WCAG AA lulus di 20 rute tanpa pelanggaran serious atau critical.
- Tidak ada request eksternal atau non-GET selama kompresi PDF.
- Mode offline berfungsi pada hasil build.

## [0.1.0] - 2026-12-14

### Ditambahkan

- Project Vite 7 + React 19 + TypeScript strict di `C:\Users\ASUS\utilo`.
- Tailwind CSS 4 dengan token warna, font, dan radius Utilo di `src/index.css`.
- Font self-host subset latin: Instrument Sans, Instrument Serif, IBM Plex Mono.
- Dependency inti: React Router 7, pdf-lib, pdfjs-dist, jszip, comlink, lucide-react.
- Tool pengujian: Vitest, Testing Library, Playwright, axe-core.
- Script `typecheck` dan `test`.

### Catatan

- Build produksi lulus dengan 36 modul.
- Belum ada halaman, komponen, atau worker. Ini masih fondasi M0.
