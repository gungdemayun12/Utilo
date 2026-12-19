import type { Locale } from "../lib/i18n/locale";
import { OFFICE_TOOL_COPY } from "./officeCopy";
import { CREATIVE_TOOL_COPY } from "./creativeCopy";
import { HOME_FAQ_EN, TOOL_COPY_EN } from "./toolCopy.en";
import type { ToolId } from "./tools";

export type FaqItem = {
  question: string;
  answer: string;
};

export type ToolCopy = {
  intro: string[];
  when: { title: string; text: string }[];
  steps: string[];
  limits: string[];
  privacy: string;
  faq: FaqItem[];
};

const PRIVACY_NOTE =
  "Utilo tidak menyimpan file setelah proses selesai. Hasil hanya tersedia selama halaman ini terbuka, dan file asli tidak diubah.";

export const TOOL_COPY: Record<ToolId, ToolCopy> = {
  "compress-pdf": {
    intro: [
      "Portal kampus, CPNS, dan lamaran kerja sering menolak file di atas 200 KB, 500 KB, 1 MB, atau 2 MB. Utilo membaca PDF, merender ulang halaman seperlunya, lalu mencari kombinasi resolusi dan kualitas yang paling dekat dengan targetmu.",
      "Hasil bisa diunduh langsung setelah proses selesai. File asli tidak diubah, dan tidak ada salinan yang tersimpan setelah halaman ditutup.",
    ],
    when: [
      {
        title: "Portal menolak berkas",
        text: "Kamu sudah menyiapkan PDF, tetapi portal menampilkan pesan bahwa ukuran file melebihi batas. Pilih target yang sama dengan batas portal.",
      },
      {
        title: "Kirim lewat email atau WhatsApp",
        text: "Lampiran email dan pesan sering punya batas ukuran. Mode Kecil membantu untuk dokumen yang isinya masih terbaca di layar ponsel.",
      },
      {
        title: "Arsip tugas dan laporan",
        text: "PDF hasil scan bisa sangat besar. Kompres ke 1 MB agar mudah disimpan dan dikirim tanpa kehilangan jumlah halaman.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tentukan ukuran target dan mode kompres.",
      "Baca catatan mode, lalu tekan Kompres PDF.",
      "Tunggu sampai halaman selesai diproses.",
      "Unduh hasil, lalu periksa apakah portal menerima file itu.",
    ],
    limits: [
      "PDF terkunci dan PDF rusak tidak bisa diproses.",
      "Mode Tajam, Seimbang, dan Kecil mengubah halaman menjadi gambar. Teks tidak lagi bisa dipilih atau dicari.",
      "Mode Pertahankan teks menjaga teks tetap bisa dipilih, tetapi penurunan ukurannya biasanya kecil.",
      "PDF yang sudah terkompresi sulit dikecilkan lagi tanpa mengurangi kualitas gambar.",
      "Target tidak selalu tercapai. Utilo menampilkan hasil terkecil yang bisa dibuat.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk kompresi yang kamu minta. Utilo tidak menyimpan file setelah proses selesai dan tidak membagikannya ke pihak lain.",
      },
      {
        question: "Apakah teks masih bisa dipilih?",
        answer:
          "Hanya jika kamu memakai mode Pertahankan teks. Mode Tajam, Seimbang, dan Kecil merender halaman menjadi gambar, jadi teks tidak bisa dipilih.",
      },
      {
        question: "Kenapa hasil tidak mencapai target?",
        answer:
          "Setiap PDF punya isi yang berbeda. PDF dengan banyak gambar beresolusi tinggi bisa tetap besar. Jika target tidak tercapai, Utilo memberi hasil terkecil dan saran mode.",
      },
      {
        question: "Apakah bisa kompres banyak PDF sekaligus?",
        answer:
          "Halaman ini memproses satu PDF per waktu agar hasilnya stabil. Untuk banyak file, ulangi proses satu per satu.",
      },
      {
        question: "Apakah hasilnya diberi watermark?",
        answer:
          "Tidak ada cap atau gambar di dalam dokumen, jadi isi PDF tetap bersih. Hanya nama file hasil yang ditandai Utilo agar mudah dikenali.",
      },
    ],
  },
  "merge-pdf": {
    intro: [
      "Berkas lamaran sering terdiri dari CV, transkrip, ijazah, dan sertifikat yang terpisah. Utilo menggabungkannya menjadi satu PDF dengan urutan yang kamu tentukan.",
      "Setiap halaman disalin dari dokumen asli tanpa dirasterisasi, jadi ukuran dan orientasi halaman tetap seperti sumbernya.",
    ],
    when: [
      {
        title: "Berkas lamaran jadi satu",
        text: "Gabungkan CV, surat lamaran, dan sertifikat dengan urutan yang diminta portal. Ubah urutan sebelum menekan Gabung PDF.",
      },
      {
        title: "Tugas kelompok",
        text: "Satukan bagian dari beberapa anggota kelompok menjadi satu laporan. Setiap file bisa dihapus jika ada versi yang salah.",
      },
      {
        title: "Administrasi kampus",
        text: "Gabungkan formulir, KTP, dan bukti pembayaran menjadi satu berkas agar tidak ada lampiran yang terlewat.",
      },
    ],
    steps: [
      "Pilih dua PDF atau lebih.",
      "Periksa jumlah halaman dan total ukuran.",
      "Ubah urutan dengan tombol naik dan turun.",
      "Beri nama file hasil, lalu tekan Gabung PDF.",
      "Unduh PDF gabungan dan buka untuk memeriksa urutannya.",
    ],
    limits: [
      "Minimal dua file dan maksimal 50 file sekali proses.",
      "Total ukuran satu proses dibatasi 200 MB.",
      "Bookmark, tautan internal, dan formulir interaktif tidak dijamin ikut terbawa.",
      "PDF terkunci atau rusak ditolak dengan pesan yang menyebut nama file.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Berapa file yang bisa digabung?",
        answer:
          "Sampai 50 file dengan total 200 MB. Untuk file yang sangat besar, gabungkan dalam beberapa kelompok lebih kecil.",
      },
      {
        question: "Apakah bookmark ikut terbawa?",
        answer:
          "Tidak dijamin. Utilo menyalin halaman, bukan struktur navigasi PDF. Bookmark dan tautan internal bisa hilang.",
      },
      {
        question: "Bisa mengatur urutan?",
        answer:
          "Bisa. Gunakan tombol naik dan turun di setiap baris file. Urutan di daftar adalah urutan halaman di hasil.",
      },
      {
        question: "Apakah file terkunci bisa digabung?",
        answer:
          "Tidak. Buka kunci PDF di aplikasi lain, simpan ulang, lalu masukkan lagi ke Utilo.",
      },
      {
        question: "Apakah hasilnya satu PDF?",
        answer:
          "Ya. Semua halaman dari file yang dipilih menjadi satu PDF dengan nama yang kamu tentukan.",
      },
    ],
  },
  "split-pdf": {
    intro: [
      "Kadang kamu hanya perlu tiga halaman dari laporan 40 halaman. Utilo menampilkan thumbnail setiap halaman, lalu memisahkan halaman yang dipilih menjadi PDF baru.",
      "Kamu juga bisa memecah setiap halaman menjadi file terpisah dan mengunduhnya sebagai ZIP. Halaman asli tetap utuh.",
    ],
    when: [
      {
        title: "Ambil lampiran tertentu",
        text: "Dari satu berkas gabungan, ambil hanya halaman KTP dan ijazah, lalu kirim PDF yang lebih kecil.",
      },
      {
        title: "Pecah laporan per bab",
        text: "Gunakan mode Setiap halaman untuk memisahkan hasil scan, lalu susun ulang file sesuai kebutuhan.",
      },
      {
        title: "Sisakan halaman penting",
        text: "Pilih halaman yang ingin dipertahankan. Halaman lain tidak ikut ke hasil, tetapi file asli tidak berubah.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tunggu thumbnail halaman muncul.",
      "Pilih mode rentang, pilih halaman, atau setiap halaman.",
      "Periksa jumlah halaman yang akan diambil.",
      "Tekan Pisah PDF, lalu unduh hasilnya.",
    ],
    limits: [
      "Rentang harus di antara 1 dan jumlah halaman PDF.",
      "Rentang terbalik seperti 5-3 dianggap tidak valid.",
      "Duplikat halaman dihapus dari hasil dan diberi catatan.",
      "Mode Setiap halaman menghasilkan ZIP dengan satu PDF per halaman.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa ambil halaman tertentu?",
        answer:
          "Bisa. Tulis rentang seperti 1-3, 5, 7-9 atau klik thumbnail di mode Pilih halaman.",
      },
      {
        question: "Bagaimana format rentangnya?",
        answer:
          "Gunakan angka dan tanda hubung. Pisahkan beberapa bagian dengan koma. Spasi diabaikan, jadi 1-3, 5 dan 1 - 3 , 5 sama-sama diterima.",
      },
      {
        question: "Bisa pisah setiap halaman?",
        answer:
          "Bisa. Mode Setiap halaman membuat satu PDF untuk tiap halaman, lalu membungkusnya dalam ZIP.",
      },
      {
        question: "Apakah hasilnya ZIP?",
        answer:
          "Hanya pada mode Setiap halaman. Mode Rentang halaman dan Pilih halaman menghasilkan satu PDF.",
      },
      {
        question: "Apakah file asli berubah?",
        answer:
          "Tidak. Utilo membaca file asli dan membuat PDF baru. File asli tetap seperti semula.",
      },
    ],
  },
  "rotate-pdf": {
    intro: [
      "Halaman hasil scan kadang tersimpan miring atau terbalik. Utilo memutar halaman PDF tanpa mengubah isi, teks, atau kualitas gambar.",
      "Putar semua halaman sekaligus, atau pilih rentang tertentu jika hanya sebagian yang perlu diperbaiki.",
    ],
    when: [
      {
        title: "Scan miring",
        text: "Hasil pemindai kadang menyimpan halaman dalam posisi landscape. Putar 90 derajat agar teks kembali tegak.",
      },
      {
        title: "Lampiran terbalik",
        text: "Halaman yang terbalik 180 derajat bisa diperbaiki tanpa memindai ulang dokumen.",
      },
      {
        title: "Campuran orientasi",
        text: "Putar hanya halaman tertentu sehingga semua halaman punya arah baca yang sama.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Pilih semua halaman atau tulis rentang.",
      "Tentukan sudut 90, 180, atau 270 derajat.",
      "Tekan Putar PDF.",
      "Unduh hasil dan periksa arah halaman.",
    ],
    limits: [
      "Rotasi hanya mengubah arah tampilan halaman, bukan isi atau kualitas gambar.",
      "Sudut yang tersedia 90, 180, dan 270 derajat.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
      "File asli tidak diubah; hasil disimpan sebagai PDF baru.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah kualitas turun?",
        answer:
          "Tidak. Utilo hanya mengubah rotasi halaman. Teks, gambar, dan resolusi tetap seperti aslinya.",
      },
      {
        question: "Bisa putar sebagian halaman?",
        answer:
          "Bisa. Pilih opsi Rentang, lalu tulis rentang seperti 1-3, 5.",
      },
      {
        question: "Bisa memutar 180 derajat?",
        answer:
          "Bisa. Pilih sudut 180 untuk membalik halaman yang terbalik.",
      },
      {
        question: "Apakah file asli berubah?",
        answer:
          "Tidak. Hasil disimpan sebagai PDF baru dengan akhiran -diputar.",
      },
      {
        question: "Apakah hasilnya diberi watermark?",
        answer:
          "Tidak ada cap di dalam dokumen, isi hasil tetap bersih. Hanya nama file yang ditandai Utilo.",
      },
    ],
  },
  "delete-pages": {
    intro: [
      "Laporan kadang menyertakan halaman kosong, lampiran ganda, atau bagian yang tidak perlu dikirim. Utilo menghapus halaman tersebut dan menyusun ulang PDF tanpa mengubah halaman lain.",
      "Pilih halaman lewat thumbnail atau tulis rentang. Urutan halaman yang tersisa tetap sama.",
    ],
    when: [
      {
        title: "Halaman kosong",
        text: "Hasil scan sering menyisipkan halaman kosong di akhir. Hapus agar berkas lebih rapi.",
      },
      {
        title: "Lampiran ganda",
        text: "Jika satu dokumen tidak sengaja masuk dua kali, hapus salah satunya tanpa mengubah urutan lampiran lain.",
      },
      {
        title: "Bagian internal",
        text: "Sebelum mengirim dokumen ke pihak lain, hapus halaman catatan atau data yang tidak perlu dibagikan.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tunggu thumbnail muncul.",
      "Klik halaman yang ingin dihapus, atau tulis rentang.",
      "Periksa jumlah halaman yang tersisa.",
      "Tekan Hapus halaman, lalu unduh hasilnya.",
    ],
    limits: [
      "Minimal satu halaman harus tersisa.",
      "Nomor halaman yang sudah tercetak di dokumen tidak diperbarui otomatis.",
      "Bookmark dan tautan internal bisa berubah setelah halaman dihapus.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa menghapus beberapa halaman sekaligus?",
        answer:
          "Bisa. Klik beberapa thumbnail atau tulis rentang seperti 2-4, 7.",
      },
      {
        question: "Apakah halaman lain berubah?",
        answer:
          "Tidak. Halaman yang tersisa disalin apa adanya, tanpa dirasterisasi.",
      },
      {
        question: "Bisa membatalkan setelah diproses?",
        answer:
          "File asli tidak diubah, jadi kamu bisa memulai ulang kapan saja. Hasil yang sudah diunduh perlu diganti secara manual.",
      },
      {
        question: "Apakah nomor halaman ikut menyesuaikan?",
        answer:
          "Tidak. Jika nomor halaman sudah menjadi bagian dari isi dokumen, nomor itu tetap seperti aslinya.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "page-numbers": {
    intro: [
      "Nomor halaman membantu dokumen resmi lebih mudah dirujuk, terutama saat dilampirkan bersama berkas lain. Utilo menambahkan nomor ke setiap halaman dengan format dan posisi yang kamu pilih.",
      "Nomor ditambahkan sebagai teks baru di atas halaman, sehingga isi dokumen tidak berubah.",
    ],
    when: [
      {
        title: "Lampiran resmi",
        text: "Beri nomor pada berkas gabungan agar mudah disebut saat ditinjau oleh penerima.",
      },
      {
        title: "Laporan dan proposal",
        text: "Tambahkan nomor di bawah tengah atau bawah kanan dengan format 1 / N.",
      },
      {
        title: "Kumpulan sertifikat",
        text: "Beri nomor urut pada kumpulan sertifikat yang digabung menjadi satu PDF.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Pilih posisi nomor.",
      "Tentukan format, nomor awal, ukuran, dan margin.",
      "Tekan Tambah nomor.",
      "Unduh hasil dan periksa halaman pertama serta terakhir.",
    ],
    limits: [
      "Nomor ditambahkan ke semua halaman; halaman tertentu belum bisa dilewati.",
      "Nomor lama yang sudah tercetak tidak dihapus.",
      "Pada halaman berlatar gelap, nomor mungkin kurang terbaca.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa mulai dari nomor tertentu?",
        answer:
          "Bisa. Isi Nomor awal, misalnya 5, maka halaman pertama mendapat nomor 5.",
      },
      {
        question: "Format apa yang tersedia?",
        answer:
          "Angka saja (1), Halaman 1, atau 1 / N. Pilih sesuai gaya dokumenmu.",
      },
      {
        question: "Bisa hanya halaman tertentu?",
        answer:
          "Saat ini nomor berlaku untuk semua halaman. Untuk hasil selektif, pisahkan dulu bagian yang ingin diberi nomor.",
      },
      {
        question: "Apakah teks asli berubah?",
        answer:
          "Tidak. Nomor ditambahkan sebagai lapisan teks baru di margin halaman.",
      },
      {
        question: "Apakah ada watermark?",
        answer:
          "Tidak ada cap di dalam dokumen. Hanya nomor halaman yang kamu atur, dan nama file ditandai Utilo.",
      },
    ],
  },
  "watermark-pdf": {
    intro: [
      "Watermark membantu menandai dokumen sebagai draft, rahasia, atau milik organisasi. Utilo menambahkan teks watermark ke setiap halaman dengan ukuran dan transparansi yang bisa diatur.",
      "Watermark berupa teks, bukan gambar. Kamu bisa memilih sudut 0, 45, atau -45 derajat.",
    ],
    when: [
      {
        title: "Dokumen draft",
        text: "Tandai versi kerja dengan kata DRAFT agar tidak tertukar dengan versi final.",
      },
      {
        title: "Arsip internal",
        text: "Beri tanda INTERNAL atau nama organisasi sebelum dokumen dibagikan ke tim.",
      },
      {
        title: "Sampel dan pratinjau",
        text: "Tambahkan watermark pada sampel yang dikirim ke calon klien.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tulis teks watermark.",
      "Atur ukuran, sudut, dan transparansi.",
      "Tekan Tambah watermark.",
      "Unduh hasil dan periksa keterbacaannya.",
    ],
    limits: [
      "Watermark berupa teks; gambar atau logo belum didukung.",
      "Watermark lama di dalam dokumen tidak dihapus.",
      "Transparansi tinggi bisa membuat watermark sulit terlihat saat dicetak.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa memakai logo?",
        answer:
          "Saat ini watermark berupa teks. Logo gambar belum didukung.",
      },
      {
        question: "Apakah watermark bisa dihapus?",
        answer:
          "Watermark ditambahkan sebagai lapisan teks di halaman. Menghapusnya kembali membutuhkan alat penyunting PDF.",
      },
      {
        question: "Bisa mengatur kemiringan?",
        answer:
          "Bisa. Pilih 0 derajat untuk horizontal, 45 untuk diagonal, atau -45 untuk arah sebaliknya.",
      },
      {
        question: "Apakah semua halaman diberi watermark?",
        answer:
          "Ya, watermark diterapkan ke seluruh halaman dalam satu proses.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "pdf-to-text": {
    intro: [
      "Teks dari PDF kadang perlu disalin ke dokumen lain. Utilo membaca teks per halaman, menampilkannya untuk diperiksa, lalu menyiapkan file TXT yang bisa diunduh.",
      "PDF hasil scan yang hanya berisi gambar tidak punya lapisan teks. Untuk dokumen seperti itu, hasil akan kosong dan perlu OCR.",
    ],
    when: [
      {
        title: "Salin kutipan",
        text: "Ambil isi laporan atau jurnal untuk dikutip di catatan dan dokumen kerja.",
      },
      {
        title: "Olah data teks",
        text: "Pindahkan isi PDF ke pengolah kata atau spreadsheet untuk dirapikan.",
      },
      {
        title: "Arsip teks",
        text: "Simpan versi TXT yang lebih ringan untuk pencarian dan pencadangan.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tekan Ambil teks.",
      "Periksa hasil di kotak teks.",
      "Salin teks atau unduh sebagai TXT.",
      "Jika hasil kosong, periksa apakah PDF berupa hasil scan.",
    ],
    limits: [
      "PDF hasil scan tanpa lapisan teks memerlukan OCR.",
      "Urutan kolom dan tabel bisa berubah saat teks diekstrak.",
      "Format huruf, warna, dan gambar tidak ikut ke TXT.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Kenapa hasilnya kosong?",
        answer:
          "Kemungkinan PDF hanya berisi gambar hasil scan. Utilo membaca lapisan teks, bukan mengenali tulisan pada gambar.",
      },
      {
        question: "Apakah format asli dipertahankan?",
        answer:
          "Tidak. Hasil berupa teks biasa. Kolom, tabel, dan tata letak tidak dipertahankan.",
      },
      {
        question: "Bisa mengambil semua halaman?",
        answer:
          "Ya. Semua halaman dibaca berurutan dan digabung dalam satu hasil teks.",
      },
      {
        question: "Bisa langsung menyalin?",
        answer:
          "Bisa. Gunakan tombol Salin teks setelah proses selesai.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk membaca teks dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "pdf-to-jpg": {
    intro: [
      "Beberapa penerima pesan hanya bisa membuka gambar, bukan PDF. Utilo merender halaman PDF menjadi JPG dengan resolusi yang kamu pilih.",
      "Unduh satu gambar jika PDF hanya punya satu halaman, atau ZIP berisi semua halaman dengan nama berurutan.",
    ],
    when: [
      {
        title: "Kirim halaman lewat WhatsApp",
        text: "Ubah halaman tertentu menjadi JPG agar bisa dilihat langsung tanpa aplikasi PDF.",
      },
      {
        title: "Tempel di dokumen lain",
        text: "Gunakan JPG 150 DPI untuk presentasi atau catatan, dan 300 DPI untuk kebutuhan cetak.",
      },
      {
        title: "Pratinjau cepat",
        text: "Buat gambar dari halaman pertama untuk memeriksa hasil scan sebelum dikirim.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Atur resolusi dan kualitas JPG.",
      "Pilih semua halaman atau rentang tertentu.",
      "Tekan Ubah ke JPG.",
      "Unduh JPG tunggal atau ZIP semua halaman.",
    ],
    limits: [
      "Teks pada JPG tidak bisa dicari atau dipilih.",
      "Resolusi 300 DPI menghasilkan file besar dan membutuhkan waktu lebih lama.",
      "Jika satu halaman gagal dirender, proses dihentikan dan file asli tetap aman.",
      "PDF terkunci tidak bisa dibuka.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa semua halaman?",
        answer:
          "Bisa. Pilih Semua halaman, atau tulis rentang jika hanya butuh beberapa halaman.",
      },
      {
        question: "Resolusi apa yang tersedia?",
        answer:
          "72 DPI untuk pratinjau, 150 DPI untuk layar dan pesan, serta 300 DPI untuk cetak.",
      },
      {
        question: "Apakah hasilnya ZIP?",
        answer:
          "Jika lebih dari satu halaman, hasil diunduh sebagai ZIP. Jika hanya satu halaman, kamu mendapat satu file JPG.",
      },
      {
        question: "Apakah teks masih bisa dicari?",
        answer:
          "Tidak. JPG adalah gambar, jadi teks di dalamnya tidak bisa dipilih atau dicari.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk render gambar dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "pdf-to-png": {
    intro: [
      "PNG menyimpan gambar tanpa kompresi lossy, sehingga teks dan garis tetap tajam. Utilo merender halaman PDF menjadi PNG dengan resolusi yang kamu pilih.",
      "Unduh satu gambar jika hanya butuh satu halaman, atau ZIP berisi semua halaman dengan nama berurutan.",
    ],
    when: [
      {
        title: "Bahan presentasi",
        text: "Tempel halaman PDF ke slide dengan kualitas gambar yang bersih.",
      },
      {
        title: "Edit desain",
        text: "Gunakan PNG sebagai bahan di aplikasi desain tanpa artefak kompresi JPG.",
      },
      {
        title: "Arsip gambar tajam",
        text: "Simpan halaman penting sebagai PNG untuk dokumentasi jangka panjang.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Pilih resolusi 72, 150, atau 300 DPI.",
      "Pilih semua halaman atau rentang.",
      "Tekan Ubah ke PNG.",
      "Unduh satu gambar atau ZIP semua halaman.",
    ],
    limits: [
      "File PNG biasanya lebih besar daripada JPG.",
      "Teks pada PNG tidak bisa dicari atau dipilih.",
      "Resolusi 300 DPI membutuhkan waktu dan memori lebih besar.",
      "PDF terkunci tidak bisa dibuka.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apa bedanya dengan JPG?",
        answer:
          "PNG tidak memakai kompresi lossy, jadi teks dan garis lebih tajam tetapi ukurannya lebih besar.",
      },
      {
        question: "Apakah latar transparan?",
        answer:
          "Tidak. Halaman PDF dirender dengan latar putih agar hasilnya sesuai dokumen asli.",
      },
      {
        question: "Bisa semua halaman?",
        answer:
          "Bisa. Pilih Semua halaman atau tulis rentang tertentu.",
      },
      {
        question: "Apakah hasilnya ZIP?",
        answer:
          "Lebih dari satu halaman menghasilkan ZIP. Satu halaman menghasilkan satu file PNG.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk render gambar dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "images-to-pdf": {
    intro: [
      "Foto tugas, KTP, ijazah, dan catatan bisa diubah menjadi PDF yang rapi. Utilo menempatkan setiap gambar pada halaman sendiri dengan ukuran kertas, margin, dan orientasi yang kamu pilih.",
      "Transparansi PNG diberi latar putih, dan orientasi foto dari kamera ponsel dihormati saat gambar dibaca.",
    ],
    when: [
      {
        title: "Kumpulkan tugas dari foto",
        text: "Foto halaman buku atau tulisan tangan, lalu susun menjadi PDF A4 dengan margin 12 pt agar teks tidak terpotong.",
      },
      {
        title: "Lampiran administrasi",
        text: "Ubah foto KTP dan dokumen lain menjadi satu PDF yang siap dikirim.",
      },
      {
        title: "Katalog produk",
        text: "Susun foto produk menjadi PDF F4 atau Letter untuk dikirim ke pelanggan lewat WhatsApp.",
      },
    ],
    steps: [
      "Pilih sampai 50 gambar JPG, PNG, atau WebP.",
      "Atur urutan dengan tombol naik dan turun.",
      "Pilih ukuran kertas, orientasi, margin, dan penyesuaian.",
      "Tekan Buat PDF.",
      "Unduh dan buka PDF untuk memastikan tidak ada halaman yang terlewat.",
    ],
    limits: [
      "Maksimal 50 gambar dengan ukuran 25 MB per gambar.",
      "Mode Isi halaman memotong tepi gambar agar memenuhi kertas. Gunakan Muat semua jika tidak ingin ada bagian yang hilang.",
      "Ukuran Ikut gambar memakai rasio gambar dan mengabaikan margin.",
      "PDF tidak bisa mengedit isi gambar. Hasil hanya menempatkan gambar pada halaman.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Format apa yang didukung?",
        answer:
          "JPG, PNG, dan WebP. HEIC dari iPhone belum didukung di versi ini. Simpan dulu sebagai JPG dari aplikasi Foto.",
      },
      {
        question: "Bisa atur ukuran kertas?",
        answer:
          "Bisa. Pilih A4, F4 atau Folio, Letter, atau Ikut gambar. Orientasi otomatis mengikuti bentuk gambar.",
      },
      {
        question: "Bisa banyak gambar dalam satu PDF?",
        answer:
          "Bisa, sampai 50 gambar. Setiap gambar menjadi satu halaman sesuai urutan di daftar.",
      },
      {
        question: "Apakah foto dari iPhone didukung?",
        answer:
          "Foto JPG dan PNG dari iPhone didukung. File HEIC perlu diubah ke JPG terlebih dahulu.",
      },
      {
        question: "Apakah kualitas gambar turun?",
        answer:
          "Gambar disimpan ulang sebagai JPEG. Mode Tinggi memakai kualitas 0,92, sedangkan mode Kecil memakai 0,72 agar PDF lebih ringan.",
      },
    ],
  },
  "compress-image": {
    intro: [
      "Foto produk dan pas foto sering melebihi batas unggah portal. Utilo mengecilkan gambar ke target ukuran, mengubah dimensi, atau mengganti format tanpa mengubah rasio.",
      "Proses berjalan per gambar dan bisa dilakukan untuk banyak file sekaligus. Hasil batch bisa diunduh sebagai ZIP.",
    ],
    when: [
      {
        title: "Foto produk untuk WhatsApp",
        text: "Kompres ke 200 KB dan dimensi 1280 px agar foto tetap tajam di layar ponsel.",
      },
      {
        title: "Syarat unggah portal",
        text: "Ubah foto ke 100 KB dengan format JPG untuk memenuhi batas unggah formulir.",
      },
      {
        title: "Kumpulan aset kecil",
        text: "Kompres puluhan gambar sekaligus, lalu unduh semua hasil dalam ZIP.",
      },
    ],
    steps: [
      "Pilih sampai 50 gambar.",
      "Tentukan target ukuran dan dimensi maksimum.",
      "Pilih format keluaran dan kualitas awal.",
      "Tekan Kompres gambar.",
      "Unduh per file atau semua hasil dalam ZIP.",
    ],
    limits: [
      "Format keluaran PNG tidak memakai pengaturan kualitas. Ukuran turun terutama lewat dimensi.",
      "Konversi ke JPG mengisi latar transparan dengan putih.",
      "Target tidak selalu tercapai jika gambar sudah sangat kecil atau berisi banyak detail.",
      "Metadata dihapus saat gambar disimpan ulang.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa target 100 KB?",
        answer:
          "Bisa. Pilih preset 100 KB atau masukkan target kustom. Utilo menurunkan kualitas dan dimensi secara bertahap sampai mendekati target.",
      },
      {
        question: "Apakah metadata dihapus?",
        answer:
          "Ya. Menyimpan ulang gambar membuang metadata EXIF, termasuk informasi lokasi dan kamera.",
      },
      {
        question: "Apakah transparansi PNG hilang?",
        answer:
          "Tidak jika format keluaran PNG atau WebP. Transparansi diganti putih hanya saat kamu memilih JPG.",
      },
      {
        question: "Bisa batch?",
        answer:
          "Bisa, sampai 50 gambar. Hasil bisa diunduh satu per satu atau sebagai ZIP.",
      },
      {
        question: "Format apa yang didukung?",
        answer:
          "Masukan JPG, PNG, dan WebP. Keluaran bisa JPG, PNG, WebP, atau mengikuti format asli.",
      },
    ],
  },
  "convert-image": {
    intro: [
      "Setiap platform punya format gambar favorit. Utilo mengubah JPG, PNG, dan WebP ke format yang kamu pilih, satu file atau sekaligus.",
      "Transparansi PNG dan WebP dipertahankan saat keluaran PNG atau WebP. Jika memilih JPG, latar transparan menjadi putih.",
    ],
    when: [
      {
        title: "Portal meminta JPG",
        text: "Ubah PNG atau WebP menjadi JPG agar diterima formulir dan portal lamaran.",
      },
      {
        title: "Situs butuh WebP",
        text: "Konversi foto ke WebP agar halaman web lebih ringan tanpa kehilangan banyak detail.",
      },
      {
        title: "Simpan PNG transparan",
        text: "Ubah JPG ke PNG saat gambar akan disunting atau ditempel ke desain berlatar berwarna.",
      },
    ],
    steps: [
      "Pilih satu atau banyak gambar.",
      "Tentukan format keluaran: JPG, PNG, atau WebP.",
      "Atur kualitas untuk JPG atau WebP.",
      "Tekan Konversi gambar.",
      "Unduh per file atau semua hasil dalam ZIP.",
    ],
    limits: [
      "JPG tidak mendukung transparansi; latar transparan menjadi putih.",
      "Konversi ke JPG atau WebP dapat menurunkan kualitas sedikit.",
      "Metadata seperti lokasi kamera dihapus saat gambar disimpan ulang.",
      "HEIC belum didukung; ubah dulu ke JPG.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Format apa yang didukung?",
        answer:
          "Masukan JPG, PNG, dan WebP. Keluaran bisa JPG, PNG, atau WebP.",
      },
      {
        question: "Apakah transparansi hilang?",
        answer:
          "Tidak jika memilih PNG atau WebP. Transparansi hanya diganti putih saat memilih JPG.",
      },
      {
        question: "Bisa banyak file sekaligus?",
        answer:
          "Bisa, sampai 50 gambar. Semua hasil bisa diunduh sebagai ZIP.",
      },
      {
        question: "Apakah kualitas turun?",
        answer:
          "PNG menyimpan gambar tanpa kompresi lossy. JPG dan WebP memakai kompresi, jadi kualitas bisa sedikit berubah.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk konversi dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "resize-image": {
    intro: [
      "Gambar yang terlalu besar memperlambat halaman web dan sering ditolak formulir. Utilo mengubah sisi terpanjang gambar ke ukuran yang kamu tentukan, dengan rasio tetap.",
      "Bisa untuk satu gambar atau banyak gambar sekaligus. Hasil batch diunduh sebagai ZIP.",
    ],
    when: [
      {
        title: "Foto untuk situs web",
        text: "Perkecil foto ke 1280 px agar halaman lebih cepat dibuka tanpa membuat gambar pecah.",
      },
      {
        title: "Batas unggah formulir",
        text: "Sesuaikan dimensi gambar dengan syarat portal, lalu simpan sebagai JPG.",
      },
      {
        title: "Bahan cetak",
        text: "Perbesar gambar ke ukuran yang dibutuhkan, atau kecilkan agar file lebih ringan.",
      },
    ],
    steps: [
      "Pilih satu atau banyak gambar.",
      "Tentukan sisi terpanjang dalam piksel.",
      "Pilih format keluaran dan kualitas.",
      "Tekan Ubah ukuran.",
      "Unduh per file atau semua hasil dalam ZIP.",
    ],
    limits: [
      "Rasio gambar selalu dipertahankan.",
      "Memperbesar gambar tidak menambah detail yang tidak ada di sumber.",
      "Format PNG tidak memakai pengaturan kualitas.",
      "Metadata EXIF tidak ikut ke hasil.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah rasio berubah?",
        answer:
          "Tidak. Utilo menyesuaikan sisi terpanjang dan menghitung sisi lainnya secara proporsional.",
      },
      {
        question: "Bisa semua file sekaligus?",
        answer:
          "Bisa, sampai 50 gambar. Hasil bisa diunduh sebagai ZIP.",
      },
      {
        question: "Apakah memperbesar gambar membuat lebih tajam?",
        answer:
          "Tidak. Utilo hanya mengubah dimensi. Detail yang tidak ada di gambar asli tidak bisa ditambahkan.",
      },
      {
        question: "Format apa yang bisa dipilih?",
        answer:
          "Format asli, JPG, PNG, atau WebP. Kualitas bisa diatur untuk JPG dan WebP.",
      },
      {
        question: "Apakah kualitas turun?",
        answer:
          "Jika ukuran diperkecil dan disimpan sebagai JPG atau WebP, detail halus bisa berkurang. PNG mempertahankan kualitas lebih baik.",
      },
    ],
  },
  "reorder-pages": {
    intro: [
      "Urutan halaman kadang baru terasa salah setelah PDF selesai disusun. Utilo menyalin halaman ke urutan baru tanpa mengubah isi, teks, atau kualitas gambar.",
      "Naikkan atau turunkan tiap halaman di daftar urutan, atau balik seluruh urutan dengan satu tombol. Periksa posisi sebelum menekan Susun halaman.",
    ],
    when: [
      {
        title: "Lampiran tidak sesuai urutan",
        text: "Berkas lamaran kadang meminta CV lebih dulu, baru surat lamaran dan sertifikat. Susun ulang tanpa menggabung file dari awal.",
      },
      {
        title: "Halaman pembuka di akhir",
        text: "Hasil scan sering menaruh halaman sampul di belakang. Pindahkan ke depan agar dokumen lebih mudah dibaca.",
      },
      {
        title: "Presentasi lebih runtut",
        text: "Susun halaman handout atau modul sesuai alur yang kamu rencanakan sebelum dibagikan.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tunggu pratinjau halaman muncul.",
      "Gunakan tombol naik atau turun untuk memindahkan halaman.",
      "Gunakan Balik urutan jika ingin membalik seluruh halaman.",
      "Tekan Susun halaman, lalu unduh hasilnya.",
    ],
    limits: [
      "Semua halaman di PDF ikut masuk ke hasil sesuai urutan baru.",
      "Setiap halaman muncul satu kali. Untuk membuang halaman, gunakan Hapus Halaman.",
      "Bookmark dan tautan internal bisa berubah setelah urutan diubah.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bagaimana cara mengubah urutan?",
        answer:
          "Gunakan tombol naik dan turun di sebelah kanan tiap halaman pada daftar urutan. Halaman paling atas menjadi halaman pertama di hasil.",
      },
      {
        question: "Bisa membalik semua halaman?",
        answer:
          "Bisa. Gunakan tombol Balik urutan untuk membalik seluruh halaman, lalu sesuaikan lagi dengan tombol naik dan turun.",
      },
      {
        question: "Apakah isi halaman berubah?",
        answer:
          "Tidak. Halaman disalin apa adanya, tanpa dirasterisasi. Teks dan gambar tetap seperti aslinya.",
      },
      {
        question: "Bisa mengulang halaman yang sama?",
        answer:
          "Belum. Satu halaman hanya bisa dipakai sekali dalam satu urutan. Untuk menduplikasi, proses dua kali lalu gabungkan hasilnya.",
      },
      {
        question: "Apakah file asli berubah?",
        answer:
          "Tidak. Utilo membuat PDF baru dan file asli tetap seperti semula.",
      },
    ],
  },
  "crop-pdf": {
    intro: [
      "Hasil scan sering menyisakan margin lebar, bayangan tepi, atau bagian kosong yang membuat halaman terlihat tidak rapi. Utilo memangkas tepi halaman sesuai margin yang kamu tentukan.",
      "Atur tiap sisi secara terpisah, periksa pratinjau, lalu unduh PDF baru. Isi halaman di luar area pangkas tidak ditampilkan, tetapi file asli tetap utuh.",
    ],
    when: [
      {
        title: "Scan dengan margin lebar",
        text: "Potong tepi kosong agar teks lebih besar saat dicetak atau dibaca di ponsel.",
      },
      {
        title: "Halaman presentasi",
        text: "Rapikan slide atau handout yang punya bingkai kosong tidak perlu.",
      },
      {
        title: "Lampiran lebih ringkas",
        text: "Kurangi area kosong sebelum menggabung beberapa PDF menjadi satu berkas.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Atur margin atas, kanan, bawah, dan kiri.",
      "Periksa pratinjau area yang akan dipakai.",
      "Tekan Pangkas PDF.",
      "Unduh hasil dan periksa halaman pertama serta terakhir.",
    ],
    limits: [
      "Margin dihitung dalam persen dari ukuran halaman, bukan milimeter.",
      "Area pangkas tidak boleh menghabiskan hampir seluruh halaman.",
      "Isi di luar area pangkas tetap tersimpan di file, tetapi tidak ditampilkan.",
      "PDF terkunci perlu dibuka kuncinya terlebih dahulu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah isi PDF dihapus?",
        answer:
          "Tidak. Utilo hanya mengubah area halaman yang ditampilkan. Isi di luar area pangkas tetap ada di file, tetapi tidak terlihat.",
      },
      {
        question: "Bisa memangkas satu sisi saja?",
        answer:
          "Bisa. Atur hanya sisi yang ingin dipotong, dan biarkan sisi lain di angka 0.",
      },
      {
        question: "Apakah pratinjau sama dengan hasil?",
        answer:
          "Pratinjau memakai halaman pertama dan menunjukkan proporsi area pangkas. Hasil akhir diterapkan ke semua halaman dengan persentase yang sama.",
      },
      {
        question: "Bisa mengembalikan hasil pangkas?",
        answer:
          "File asli tidak diubah, jadi kamu bisa memulai lagi dari PDF asli kapan saja.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. File hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "rotate-image": {
    intro: [
      "Foto dari kamera ponsel kadang tersimpan miring atau terbalik. Utilo memutar gambar 90, 180, atau 270 derajat, dan bisa membaliknya secara horizontal atau vertikal.",
      "Proses bisa dilakukan untuk satu gambar atau banyak sekaligus. Hasil batch bisa diunduh sebagai ZIP.",
    ],
    when: [
      {
        title: "Foto miring",
        text: "Putar foto hasil scan atau kamera agar tegak sebelum dikirim ke formulir.",
      },
      {
        title: "Foto terbalik",
        text: "Balik gambar 180 derajat tanpa perlu memotret ulang.",
      },
      {
        title: "Cermin dan sudut",
        text: "Balik gambar secara horizontal untuk kebutuhan desain, atau vertikal untuk memperbaiki orientasi.",
      },
    ],
    steps: [
      "Pilih satu atau banyak gambar.",
      "Tentukan sudut putar.",
      "Pilih balik horizontal atau vertikal jika perlu.",
      "Atur format dan kualitas keluaran.",
      "Tekan Putar gambar, lalu unduh hasilnya.",
    ],
    limits: [
      "Sudut yang tersedia 90, 180, dan 270 derajat.",
      "Format PNG tidak memakai pengaturan kualitas.",
      "Konversi ke JPG mengisi latar transparan dengan putih.",
      "Metadata EXIF tidak ikut ke hasil.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisa memutar banyak gambar?",
        answer:
          "Bisa, sampai 50 gambar sekali proses. Semua hasil bisa diunduh sebagai ZIP.",
      },
      {
        question: "Apakah kualitas turun?",
        answer:
          "Rotasi tidak mengubah resolusi. Kualitas bisa sedikit berubah jika kamu memilih JPG atau WebP dengan kompresi.",
      },
      {
        question: "Apa bedanya balik horizontal dan vertikal?",
        answer:
          "Balik horizontal mencerminkan gambar kiri ke kanan. Balik vertikal mencerminkan atas ke bawah.",
      },
      {
        question: "Apakah rasio gambar berubah?",
        answer:
          "Rasio tetap. Saat diputar 90 atau 270 derajat, lebar dan tinggi bertukar posisi.",
      },
      {
        question: "Format apa yang didukung?",
        answer:
          "Masukan JPG, PNG, dan WebP. Keluaran bisa mengikuti format asli, JPG, PNG, atau WebP.",
      },
    ],
  },
  "qr-code": {
    intro: [
      "QR code memudahkan orang membuka tautan, menyimpan nomor, atau membaca informasi tanpa mengetik. Utilo membuat QR dari teks apa pun dan menyiapkannya dalam PNG atau SVG.",
      "Atur ukuran, margin, dan tingkat koreksi galat. SVG cocok untuk dicetak besar karena tetap tajam di segala ukuran.",
    ],
    when: [
      {
        title: "Tautan untuk dibagikan",
        text: "Buat QR menuju formulir, katalog, atau halaman informasi yang ingin dibuka lewat ponsel.",
      },
      {
        title: "Menu dan brosur",
        text: "Tempel QR di meja, poster, atau brosur agar pelanggan bisa membuka menu digital.",
      },
      {
        title: "Kartu dan label",
        text: "Simpan nomor telepon, alamat email, atau teks singkat dalam QR yang mudah dipindai.",
      },
    ],
    steps: [
      "Tulis tautan atau teks yang ingin dijadikan QR.",
      "Pilih ukuran dan tingkat koreksi galat.",
      "Periksa pratinjau QR.",
      "Unduh PNG untuk layar atau SVG untuk cetak.",
      "Pindai hasilnya sekali sebelum dibagikan.",
    ],
    limits: [
      "QR code tidak mengenkripsi isi. Siapa pun yang memindainya bisa membaca teks atau tautan.",
      "Teks yang sangat panjang membuat QR lebih rapat dan sulit dipindai dari jauh.",
      "Koreksi galat tinggi berguna untuk cetak, tetapi membuat pola lebih padat.",
      "Periksa hasil pindai sebelum mencetak dalam jumlah banyak.",
    ],
    privacy:
      "Isi QR tidak dikirim ke mana pun. QR dibuat di perangkatmu dan tidak disimpan setelah halaman ditutup.",
    faq: [
      {
        question: "Apakah QR code aman?",
        answer:
          "QR code hanya menyimpan teks atau tautan yang kamu tulis. Siapa pun yang memindainya bisa membaca isi itu, jadi jangan masukkan informasi rahasia.",
      },
      {
        question: "Kapan memakai SVG?",
        answer:
          "Gunakan SVG untuk cetak besar seperti poster atau spanduk karena tidak pecah saat diperbesar. PNG lebih mudah ditempel di dokumen dan media sosial.",
      },
      {
        question: "Apa itu koreksi galat?",
        answer:
          "Koreksi galat menentukan seberapa banyak bagian QR yang boleh rusak atau tertutup dan masih bisa dipindai. Tingkat tinggi lebih tahan noda, tetapi polanya lebih padat.",
      },
      {
        question: "Bisa membuat QR untuk nomor telepon?",
        answer:
          "Bisa. Tulis nomor telepon, atau gunakan format tel: diikuti nomor agar ponsel langsung menawarkan panggilan.",
      },
      {
        question: "Apakah QR bisa kedaluwarsa?",
        answer:
          "Tidak. QR ini statis, isinya tidak berubah dan tidak bergantung pada layanan pihak lain.",
      },
    ],
  },
  "pas-photo": {
    intro: [
      "Pas foto untuk lamaran, visa, dan administrasi punya ukuran baku. Utilo memotong foto ke rasio 2x3, 3x4, atau 4x6, lalu menyimpan hasil 300 DPI siap cetak.",
      "Atur zoom dan posisi agar wajah berada di tengah. Foto asli tidak diubah; hasil baru disimpan sebagai JPG.",
    ],
    when: [
      {
        title: "Lamaran kerja",
        text: "Siapkan pas foto 3x4 atau 4x6 sesuai permintaan perusahaan dan portal lowongan.",
      },
      {
        title: "Visa dan administrasi",
        text: "Buat pas foto 2x3 untuk formulir, kartu, dan berkas kependudukan.",
      },
      {
        title: "Cetak ulang",
        text: "Gunakan foto yang sudah ada, atur potongan, lalu bawa hasilnya ke studio cetak.",
      },
    ],
    steps: [
      "Pilih satu foto dengan wajah yang jelas.",
      "Pilih ukuran pas foto.",
      "Atur zoom dan posisi wajah.",
      "Periksa pratinjau.",
      "Tekan Buat pas foto, lalu unduh hasilnya.",
    ],
    limits: [
      "Kualitas hasil mengikuti resolusi foto sumber.",
      "Satu foto diproses per waktu.",
      "Latar asli tetap ada; jika perlu mengganti latar, gunakan alat Ganti Latar Foto.",
      "Untuk cetak resmi, sesuaikan kembali dengan ketentuan instansi tujuan.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Ukuran apa yang tersedia?",
        answer:
          "2x3, 3x4, dan 4x6 cm. Semua hasil disimpan pada 300 DPI agar siap cetak.",
      },
      {
        question: "Bisa mengganti latar?",
        answer:
          "Tidak di halaman ini. Gunakan alat Ganti Latar Foto untuk menghapus latar dan mengganti warnanya.",
      },
      {
        question: "Apakah wajah otomatis terdeteksi?",
        answer:
          "Tidak. Kamu mengatur posisi dan zoom secara manual lewat pratinjau.",
      },
      {
        question: "Format hasilnya apa?",
        answer: "JPG dengan kualitas tinggi agar mudah dicetak dan dikirim.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. Foto hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "pdf-to-word": {
    intro: [
      "Punya PDF yang perlu diedit, tapi tidak ada Adobe Acrobat? Utilo mengekstrak semua teks dari PDF dan menyusunnya ke dalam file Word (.docx) yang langsung bisa dibuka di Microsoft Word, LibreOffice, atau Google Docs.",
      "Proses berjalan sepenuhnya di perangkatmu. Tidak ada file yang diunggah ke server, dan tidak ada akun yang dibutuhkan.",
    ],
    when: [
      {
        title: "Edit isi dokumen PDF",
        text: "Unduh DOCX, buka di Word atau Google Docs, lalu ubah teks sesuai kebutuhan.",
      },
      {
        title: "Salin konten dari laporan atau makalah",
        text: "Dapatkan semua teks dari PDF akademis, laporan, atau kontrak dalam format yang mudah diedit.",
      },
      {
        title: "Buat dokumen baru dari template PDF",
        text: "Konversi PDF formulir atau template ke Word agar bisa dimodifikasi sebelum dicetak.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tekan Konversi ke Word.",
      "Tunggu proses ekstraksi teks selesai.",
      "Unduh file DOCX.",
      "Buka di Word, LibreOffice, atau Google Docs untuk mulai mengedit.",
    ],
    limits: [
      "PDF yang hanya berisi gambar hasil scan tidak memiliki lapisan teks, sehingga hasil DOCX akan kosong.",
      "Format visual seperti tabel, kolom, dan gambar tidak dipertahankan — hanya teks yang diekstrak.",
      "Satu PDF diproses per waktu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah format PDF ke Word hasilnya sempurna?",
        answer:
          "Tidak. Konversi mengekstrak teks dan menyusunnya per halaman, tetapi tabel, gambar, dan tata letak visual tidak ikut terbawa. Untuk editing ringan dan pengambilan isi teks, hasilnya sudah cukup berguna.",
      },
      {
        question: "Kenapa DOCX yang diunduh kosong?",
        answer:
          "PDF tersebut kemungkinan hasil scan — isinya berupa gambar, bukan teks yang bisa dibaca. Gunakan PDF yang teksnya bisa diseleksi di pembaca PDF.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. PDF hanya diproses di perangkatmu dan tidak dikirim ke server mana pun.",
      },
      {
        question: "Format apa yang dihasilkan?",
        answer:
          "File DOCX standar yang kompatibel dengan Microsoft Word 2010 ke atas, LibreOffice, dan Google Docs.",
      },
    ],
  },
  "lock-pdf": {
    intro: [
      "Lindungi dokumen sensitif dengan password agar hanya pihak yang berwenang yang bisa membukanya. Cocok untuk kontrak, laporan keuangan, ijazah, dan berkas pribadi lainnya.",
      "Enkripsi berjalan sepenuhnya di perangkatmu. Tidak ada file yang meninggalkan browser.",
    ],
    when: [
      { title: "Kirim dokumen rahasia", text: "Kunci PDF sebelum mengirim lewat email atau pesan agar hanya penerima yang dimaksud bisa membukanya." },
      { title: "Arsip dokumen penting", text: "Tambahkan lapisan keamanan pada ijazah, akta, atau kontrak yang disimpan di cloud atau flash drive." },
      { title: "Batasi siapa yang bisa mengedit", text: "Gunakan password pemilik untuk mencegah orang lain mencetak atau mengubah isi PDF." },
    ],
    steps: [
      "Pilih satu PDF.",
      "Isi password buka yang ingin kamu pakai.",
      "Isi password pemilik jika ingin membatasi pengeditan (opsional).",
      "Tekan Kunci PDF.",
      "Unduh PDF terkunci dan simpan passwordnya di tempat aman.",
    ],
    limits: [
      "PDF yang sudah terkunci dengan password perlu dibuka dulu sebelum dikunci ulang.",
      "Enkripsi menggunakan standar yang didukung pdf-lib. Untuk enkripsi tingkat militer, gunakan alat khusus.",
      "Simpan password dengan baik — Utilo tidak menyimpan password dan tidak bisa memulihkannya.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Apa bedanya password buka dan password pemilik?", answer: "Password buka dibutuhkan untuk membaca PDF. Password pemilik dibutuhkan untuk mengedit, mencetak, atau menyalin isi PDF." },
      { question: "Apakah password saya aman?", answer: "Ya. Password hanya diproses di browser dan tidak pernah dikirim ke server." },
      { question: "Bagaimana jika lupa password?", answer: "Utilo tidak menyimpan password. Jika lupa, PDF tidak bisa dibuka kembali melalui Utilo." },
    ],
  },
  "sign-pdf": {
    intro: [
      "Banyak dokumen tetap meminta tanda tangan basah, dan mencetak lalu memindai lagi terasa merepotkan. Utilo menempelkan gambar tanda tangan ke PDF pada halaman, posisi, dan ukuran yang kamu pilih, tanpa aplikasi tambahan.",
      "Siapkan tanda tangan sekali di kertas, foto dengan latar polos, lalu pakai berkali-kali untuk dokumen berikutnya.",
    ],
    when: [
      {
        title: "Kontrak dan perjanjian",
        text: "Tandatangani halaman persetujuan kontrak kerja, sewa, atau kerja sama sebelum berkas dikirim ke pihak lain.",
      },
      {
        title: "Surat resmi",
        text: "Bubuhkan tanda tangan pada surat lamaran, surat izin, atau surat kuasa yang diminta dalam bentuk PDF.",
      },
      {
        title: "Formulir administrasi",
        text: "Lengkapi berkas pendaftaran yang mensyaratkan tanda tangan pada satu halaman tertentu saja.",
      },
    ],
    steps: [
      "Pilih PDF yang ingin ditandatangani.",
      "Unggah foto tanda tangan dengan latar polos.",
      "Pilih halaman tujuan, posisi, dan ukuran.",
      "Periksa ringkasan, lalu tekan Tanda tangani PDF.",
      "Unduh PDF hasilnya dan buka untuk memastikan tanda tangan sudah pas.",
    ],
    limits: [
      "Tanda tangan ditempel sebagai gambar, bukan tanda tangan digital tersertifikasi.",
      "Latar pada foto tanda tangan ikut terbawa. Gunakan kertas putih dan pencahayaan rata.",
      "PDF terkunci atau rusak tidak bisa diproses.",
      "Satu PDF dan satu gambar tanda tangan per proses.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah tanda tangan ini sah?",
        answer:
          "Utilo hanya menempelkan gambar tanda tangan ke dokumen. Keabsahan untuk keperluan resmi bergantung pada aturan penerima dokumen, dan transaksi tertentu mungkin tetap memerlukan tanda tangan digital tersertifikasi.",
      },
      {
        question: "Bagaimana cara membuat gambar tanda tangan?",
        answer:
          "Tanda tangani kertas putih dengan pena gelap, foto dari atas dengan cahaya rata, lalu pangkas agar hanya bagian tanda tangan yang tersisa.",
      },
      {
        question: "Bisakah tanda tangan dipakai berulang?",
        answer:
          "Bisa. Simpan gambar tanda tangannya di perangkat, lalu unggah lagi pada dokumen berikutnya.",
      },
      {
        question: "Bisakah menempel di halaman tertentu saja?",
        answer:
          "Bisa. Pilih semua halaman, halaman pertama, halaman terakhir, atau tulis rentang seperti 2-3.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. PDF dan gambar tanda tangan hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "redact-pdf": {
    intro: [
      "Saat membagikan dokumen, sering ada bagian yang tidak perlu dibaca orang lain: NIK, nomor rekening, alamat rumah, atau nominal gaji. Utilo menutup bagian itu dengan blok hitam agar tidak lagi terlihat di halaman.",
      "Kamu menggambar kotak tepat di atas bagian sensitif pada pratinjau, memeriksa hasilnya, lalu menyimpan PDF baru dengan area tersebut tertutup.",
    ],
    when: [
      {
        title: "Bukti pembayaran dan tagihan",
        text: "Tutup nomor rekening dan saldo sebelum mengirim bukti transfer ke grup atau ke pihak lain.",
      },
      {
        title: "Dokumen identitas",
        text: "Samarkan NIK, nomor kartu keluarga, atau alamat pada KTP dan dokumen kependudukan sebelum diunggah.",
      },
      {
        title: "Berkas kerja",
        text: "Sembunyikan nama klien, harga, atau catatan internal pada proposal yang dibagikan ke luar tim.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Pilih halaman yang ingin disensor.",
      "Tarik di atas pratinjau untuk menggambar blok hitam.",
      "Periksa tiap blok dan hapus yang salah.",
      "Tekan Simpan PDF sensor, lalu unduh dan periksa hasilnya.",
    ],
    limits: [
      "Blok ditambahkan sebagai lapisan di atas halaman. Teks di bawahnya masih tersimpan di dalam file, jadi bagian ini cocok untuk menyamarkan tampilan, bukan menghapus data dari struktur PDF.",
      "Sensor hanya berlaku pada halaman yang kamu tandai.",
      "PDF terkunci atau rusak tidak bisa diproses.",
      "Untuk keperluan hukum, pastikan kembali syarat penyamaran yang diminta penerima dokumen.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah teks di bawah blok benar-benar hilang?",
        answer:
          "Tidak sepenuhnya. Blok menutupi tampilan halaman, tetapi teks aslinya masih tersimpan di dalam PDF dan bisa dibaca alat tertentu. Jika data harus benar-benar dihapus, dokumen perlu dibuat ulang tanpa bagian itu.",
      },
      {
        question: "Bisakah menyensor beberapa halaman?",
        answer:
          "Bisa. Gambar blok di setiap halaman yang kamu pilih, lalu simpan semuanya sekaligus.",
      },
      {
        question: "Bisakah menghapus blok yang salah?",
        answer:
          "Bisa. Setiap blok bisa dihapus satu per satu sebelum kamu menyimpan hasilnya.",
      },
      {
        question: "Apakah blok masih bisa dihilangkan setelah disimpan?",
        answer:
          "Blok menjadi bagian dari halaman PDF. Untuk menghapusnya, proses dimulai ulang dari file asli.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. PDF hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "crop-image": {
    intro: [
      "Foto sering punya bagian yang mengganggu: latar berlebih, ujung meja, atau ruang kosong di tepi. Utilo memotong gambar ke rasio yang kamu butuhkan sehingga subjeknya tampil lebih penuh.",
      "Pilih rasio persegi untuk unggahan profil, lanskap untuk sampul, atau bebas bila hanya ingin memangkas tepi. Atur zoom dan posisi, lalu simpan dalam format pilihanmu.",
    ],
    when: [
      {
        title: "Foto profil dan unggahan",
        text: "Potong ke rasio 1:1 agar foto tampil pas di lingkaran atau kotak aplikasi pesan dan media sosial.",
      },
      {
        title: "Sampul dan banner",
        text: "Gunakan rasio 16:9 atau 3:2 untuk header halaman, thumbnail video, dan spanduk digital.",
      },
      {
        title: "Merapikan tepi",
        text: "Pangkas tepi yang tidak perlu pada hasil jepretan agar subjek lebih menonjol.",
      },
    ],
    steps: [
      "Pilih satu gambar.",
      "Tentukan rasio potongan.",
      "Atur zoom dan posisi pada pratinjau.",
      "Pilih format dan kualitas keluaran.",
      "Tekan Pangkas gambar, lalu unduh hasilnya.",
    ],
    limits: [
      "Satu gambar diproses per waktu.",
      "Bagian yang diperbesar melewati ukuran aslinya akan tampak kurang tajam.",
      "Mengganti format keluaran tidak bisa menambah detail yang tidak ada pada gambar asli.",
      "Gambar dengan bagian transparan sebaiknya disimpan sebagai PNG agar latar tetap bening.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Rasio apa saja yang tersedia?",
        answer:
          "Bebas, 1:1, 4:3, 3:4, 16:9, 9:16, 3:2, dan 2:3. Pilih Bebas jika hanya ingin memangkas tepi tanpa mengubah bentuk gambar.",
      },
      {
        question: "Apakah kualitas gambar turun?",
        answer:
          "Tidak, selama hasilnya tidak lebih besar dari ukuran asli. Utilo memotong pada resolusi sumber, bukan memperkecil lalu memperbesar kembali.",
      },
      {
        question: "Format keluaran apa yang bisa dipilih?",
        answer:
          "Format asli, JPG, PNG, atau WebP. Pilih PNG bila gambar punya bagian transparan yang ingin dipertahankan.",
      },
      {
        question: "Apakah bisa memotong banyak gambar sekaligus?",
        answer:
          "Halaman ini memproses satu gambar per waktu agar pratinjau tetap akurat.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. Gambar hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "compare-pdf": {
    intro: [
      "Dokumen sering melewati beberapa revisi sebelum final, dan mencari bagian yang berubah di antara dua versi dengan mata sendiri mudah terlewat. Utilo membandingkan dua PDF halaman demi halaman, baik dari tampilan maupun teksnya.",
      "Hasilnya memberi satu baris untuk tiap halaman, lengkap dengan tingkat kemiripan, potongan teks dari kedua versi, dan kotak area yang paling berbeda.",
    ],
    when: [
      {
        title: "Revisi dokumen",
        text: "Cocok untuk memastikan apakah versi terbaru proposal hanya mengubah angka atau juga menggeser bagian lain di halaman yang sama.",
      },
      {
        title: "Pengecekan kontrak",
        text: "Bandingkan draf kontrak yang dikembalikan pihak lain dengan versi yang kamu kirim untuk melihat klausul yang disentuh.",
      },
      {
        title: "Bukti perubahan",
        text: "Tunjukkan dengan jelas halaman mana yang berubah saat menyerahkan laporan hasil revisi ke atasan atau klien.",
      },
    ],
    steps: [
      "Pilih PDF A sebagai versi asli atau versi lama.",
      "Pilih PDF B sebagai versi pembanding.",
      "Tekan Bandingkan PDF dan tunggu proses selesai.",
      "Buka halaman yang ditandai berbeda untuk melihat teks dan area yang berubah.",
      "Gunakan hasilnya untuk memutuskan halaman mana yang perlu diperbaiki.",
    ],
    limits: [
      "Perbandingan visual memakai thumbnail beresolusi rendah, jadi perubahan sangat kecil dapat lolos dari gambar, meskipun masih muncul di perbandingan teks.",
      "PDF dengan halaman hasil scan tidak punya lapisan teks, sehingga perbandingan hanya mengandalkan gambar.",
      "Jumlah halaman yang berbeda antar versi akan ditandai sebagai halaman yang hanya ada di salah satu file.",
      "Kedua PDF tidak diubah dan tidak ada hasil yang diunduh selain dari halaman ini.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah PDF saya diunggah ke server?",
        answer:
          "Tidak. Kedua PDF dibaca dan dirender di halaman ini. Tidak ada data yang keluar dari perangkatmu.",
      },
      {
        question: "Seberapa akurat perbandingannya?",
        answer:
          "Perbandingan teks sangat akurat karena membandingkan isi teks per halaman. Perbandingan visual memakai grid area berukuran tetap, jadi cukup untuk menemukan bagian yang bergeser tanpa mengenali tiap karakter.",
      },
      {
        question: "Kenapa dua halaman yang terlihat sama ditandai berbeda?",
        answer:
          "Bisa jadi ada perbedaan kecil di teks, tanda baca, atau lapisan tersembunyi. Buka halaman tersebut untuk melihat potongan teks dari kedua versi.",
      },
      {
        question: "Apakah bisa membandingkan lebih dari dua PDF?",
        answer:
          "Halaman ini membandingkan dua berkas per waktu. Untuk beberapa versi, bandingkan berpasangan lalu catat halaman yang berubah.",
      },
      {
        question: "Apakah hasilnya bisa diunduh?",
        answer:
          "Belum. Hasil perbandingan tampil di halaman ini. Kamu bisa menyalin potongan teks yang terlihat atau memotret layarnya bila perlu.",
      },
    ],
  },
  "flatten-pdf": {
    intro: [
      "Formulir PDF sering menyimpan isian sebagai lapisan terpisah di atas halaman. Di sebagian penampil hasilnya terlihat benar, di penampil lain isiannya hilang, terpotong, atau masih bisa diubah. Meratakan PDF menyatukan isian itu ke dalam halaman.",
      "Pilih mode isian formulir untuk sekadar mengunci formulir, atau mode ratakan penuh bila kamu juga ingin membersihkan anotasi dan transparansi halaman.",
    ],
    when: [
      {
        title: "Mengunci formulir",
        text: "Setelah mengisi formulir pendaftaran atau lamaran, ratakan agar nilainya tidak bisa diubah penerima.",
      },
      {
        title: "Cetak dan unggah",
        text: "Portal dan mesin cetak sering mengabaikan lapisan formulir. PDF yang diratakan tampil sama di semua tempat.",
      },
      {
        title: "Merapikan hasil",
        text: "Hapus tautan, komentar, dan catatan yang menempel di halaman sebelum berkas dikirim ke pihak lain.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Tentukan mode: isian formulir atau ratakan penuh.",
      "Tekan Ratakan PDF.",
      "Periksa catatan hasil untuk melihat berapa isian dan anotasi yang diproses.",
      "Unduh PDF hasil dan buka di penampil lain untuk memastikan tampilannya sama.",
    ],
    limits: [
      "Meratakan isian formulir bersifat permanen pada berkas hasil. Nilai tidak bisa dibuka kembali dari file itu.",
      "Mode ratakan penuh juga menghapus tautan, komentar, dan transparansi halaman. Simpan file asli bila masih membutuhkannya.",
      "PDF terkunci atau rusak tidak bisa diratakan.",
      "Proses berjalan di halaman ini dan tidak mengirim berkas ke mana pun.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apa beda kedua mode?",
        answer:
          "Mode isian formulir hanya mengubah isian formulir menjadi isi halaman dan mempertahankan tautan serta komentar. Mode ratakan penuh mengerjakan hal yang sama sekaligus menghapus anotasi lain dan menyederhanakan transparansi.",
      },
      {
        question: "Apakah PDF saya tetap bisa diubah setelah diratakan?",
        answer:
          "Isian formulirnya sudah tidak bisa diubah. Halaman sendiri tetap berupa isi PDF biasa, jadi masih bisa ditambahi coretan atau dipotong di aplikasi lain.",
      },
      {
        question: "Bagaimana bila PDF tidak punya formulir?",
        answer:
          "Utilo tetap menyalin isi PDF dan memberitahunya di catatan hasil. Pada mode ratakan penuh, anotasi dan transparansi tetap dibersihkan.",
      },
      {
        question: "Apakah kualitas teksnya berubah?",
        answer:
          "Tidak. Perataan memindahkan isian formulir ke isi halaman tanpa merender ulang halaman, jadi teks dan gambar tetap tajam.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. PDF hanya dipakai untuk proses ini dan tidak disimpan setelah halaman ditutup.",
      },
    ],
  },
  "grayscale-pdf": {
    intro: [
      "Dokumen berwarna belum tentu perlu dicetak berwarna. Untuk lampiran, fotokopi, atau arsip kantor, versi hitam putih lebih hemat dan lebih mudah dibaca di printer biasa. Utilo mengubah tiap halaman menjadi abu-abu atau hitam putih.",
      "Kamu bisa memilih nada abu-abu yang mempertahankan gradasi, atau hitam putih kontras tinggi untuk teks dan garis. Resolusi juga bisa diatur agar pas untuk cetak.",
    ],
    when: [
      {
        title: "Cetak hemat",
        text: "Siapkan lampiran agar tetap tajam di printer hitam putih tanpa membuang tinta berwarna.",
      },
      {
        title: "Berkas pengumpulan",
        text: "Ikuti permintaan instansi atau sekolah yang meminta salinan dokumen hitam putih.",
      },
      {
        title: "Arsip ringan",
        text: "Kurangi bobot PDF berwarna untuk arsip internal yang hanya dibaca sesekali.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Pilih nada keluaran: abu-abu atau hitam putih.",
      "Tentukan resolusi yang diinginkan.",
      "Tekan Ubah ke hitam putih.",
      "Periksa hasil lalu unduh PDF barunya.",
    ],
    limits: [
      "Karena halaman dirender ulang menjadi gambar, lapisan teks ikut hilang. Hasilnya tidak bisa dipilih atau dicari teksnya.",
      "Ukuran file mengikuti resolusi yang dipilih. Semakin tinggi resolusinya, semakin besar berkasnya.",
      "Elemen berwarna yang punya terang mirip, misalnya merah dan hijau, akan tampak sama setelah dikonversi.",
      "PDF terkunci atau rusak tidak bisa diproses.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah teks masih bisa disalin setelah dikonversi?",
        answer:
          "Tidak. Halaman hasil berupa gambar abu-abu atau hitam putih, jadi tidak ada lapisan teks di dalamnya. Bila kamu masih butuh teks yang bisa disalin, gunakan Kompres PDF dengan mode Pertahankan teks.",
      },
      {
        question: "Resolusi apa yang sebaiknya dipilih?",
        answer:
          "150 DPI cukup untuk dibaca di layar, 200 DPI pas untuk cetak kantor, dan 300 DPI untuk hasil cetak yang lebih halus dengan berkas lebih besar.",
      },
      {
        question: "Apa beda abu-abu dan hitam putih?",
        answer:
          "Abu-abu mempertahankan gradasi tiap piksel, sedangkan hitam putih memakai ambang keras sehingga hasilnya hanya hitam dan putih. Mode hitam putih cocok untuk teks, tetapi detail foto bisa hilang.",
      },
      {
        question: "Apakah gradasi warna latar ikut hilang?",
        answer:
          "Ya. Semua warna diubah jadi derajat kecerahan, jadi latar berwarna muda akan tampak abu-abu sangat terang atau putih.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. PDF diproses saat itu juga dan tidak disimpan setelah tab ditutup.",
      },
    ],
  },
  "metadata-pdf": {
    intro: [
      "Setiap PDF membawa metadata: judul, penulis, subjek, kata kunci, program pembuat, dan tanggal. Nilai ini terbaca di penampil PDF dan bisa membocorkan nama akun kantor atau nama peralatan sebelum berkas dikirim ke luar.",
      "Utilo menampilkan metadata yang tersimpan di dalam PDF, lalu memungkinkan kamu mengubah field yang perlu atau menghapus seluruhnya. Isi halaman tidak disentuh.",
    ],
    when: [
      {
        title: "Kirim ke pihak lain",
        text: "Bersihkan nama penulis akun kantor atau nama perangkat sebelum berkas dikirim ke klien, sekolah, atau portal luar.",
      },
      {
        title: "Rapikan judul",
        text: "Ganti nama file atau judul generik seperti Untitled dengan judul laporan yang benar.",
      },
      {
        title: "Arsip dan katalog",
        text: "Tambahkan penulis, subjek, dan kata kunci agar dokumen mudah dicari di perpustakaan berkas.",
      },
    ],
    steps: [
      "Pilih satu PDF.",
      "Periksa metadata yang tampil.",
      "Ubah field yang perlu, atau tekan Hapus semua metadata.",
      "Tekan Simpan PDF baru.",
      "Unduh hasilnya dan periksa kembali bila perlu.",
    ],
    limits: [
      "Metadata yang tampil adalah yang tersimpan di kamus informasi PDF. Sebagian PDF tidak menyimpan semua field.",
      "Metadata di dalam gambar atau cap air tidak ikut berubah karena itu bagian dari halaman.",
      "Menghapus metadata tidak menghapus tanda tangan digital yang menempel pada berkas.",
      "PDF terkunci atau rusak tidak bisa diperbarui metadata-nya.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Field apa saja yang bisa diubah?",
        answer:
          "Judul, penulis, subjek, kata kunci, pembuat, dan produsen. Tanggal dibaca apa adanya dan tidak diubah kecuali kamu menghapus seluruh metadata.",
      },
      {
        question: "Apa efek menghapus semua metadata?",
        answer:
          "Field judul, penulis, subjek, kata kunci, pembuat, dan produsen dikosongkan, begitu pula tanggalnya. Isi halaman tidak berubah.",
      },
      {
        question: "Apakah kata kunci ditulis satu per satu?",
        answer:
          "Tulis dalam satu baris dan pisahkan dengan koma. Utilo memecahnya menjadi daftar kata kunci yang benar.",
      },
      {
        question: "Apakah metadata bisa dikembalikan?",
        answer:
          "Ya, selama kamu belum mengganti berkas aslinya. Metadata hanya ditulis ke berkas hasil baru.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. Metadata dibaca dan ditulis saat kamu menekan simpan, dan tidak ada file yang dikirim ke server.",
      },
    ],
  },
  "text-to-pdf": {
    intro: [
      "Terkadang isi dokumen cuma beberapa paragraf: catatan rapat, daftar belanja, naskah singkat, atau isi pesan yang perlu dikirim sebagai berkas. Menyalinnya ke aplikasi pengolah kata lalu mengubahnya ke PDF rasanya berlebihan.",
      "Tempel teksnya, pilih ukuran kertas dan huruf, dan Utilo akan membungkus teks menjadi halaman PDF yang rapi secara otomatis.",
    ],
    when: [
      {
        title: "Catatan rapat",
        text: "Rapikan poin catatan meeting menjadi lampiran PDF yang dibagikan ke tim setelah pertemuan.",
      },
      {
        title: "Naskah singkat",
        text: "Kirim keterangan atau naskah pendek lewat email sebagai berkas terpisah, bukan menumpuk di isi pesan.",
      },
      {
        title: "Dari file TXT",
        text: "Unggah file TXT, lalu jadikan PDF dengan pembagian halaman dan margin yang rapi.",
      },
    ],
    steps: [
      "Tempel atau tulis teks pada kotak isian, atau unggah berkas TXT.",
      "Isi nama file bila perlu.",
      "Pilih ukuran kertas, jenis huruf, dan ukuran huruf.",
      "Tekan Buat PDF.",
      "Unduh PDF hasilnya.",
    ],
    limits: [
      "Font standar PDF hanya mendukung abjad Latin. Emoji dan aksara non-Latin disederhanakan atau dihilangkan, dan jumlahnya dilaporkan di catatan hasil.",
      "Teks yang sangat panjang dipecah ke beberapa halaman secara otomatis. Batas teks halaman ini 200.000 karakter.",
      "Format teks seperti tebal, miring, atau tabel tidak dibaca karena sumbernya berupa teks biasa.",
      "PDF terkunci atau rusak yang diunggah sebagai TXT tidak diproses.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah saya perlu membuat akun?",
        answer:
          "Tidak. Tidak perlu akun, dan tidak ada berkas yang diunggah ke server.",
      },
      {
        question: "Ukuran kertas apa yang tersedia?",
        answer:
          "A4, F4, dan Letter. Pilih F4 bila dokumen akan dicetak di Indonesia, dan Letter untuk berkas yang dikirim ke Amerika Serikat.",
      },
      {
        question: "Kenapa emoji hilang?",
        answer:
          "Font standar PDF tidak punya gambar emoji. Karakter di luar abjad Latin disederhanakan agar tidak membuat proses gagal, dan jumlahnya dilaporkan setelah proses selesai.",
      },
      {
        question: "Apakah teks bisa disalin dari PDF hasilnya?",
        answer:
          "Bisa. PDF hasil berisi teks sungguhan, bukan gambar, sehingga tetap bisa dicari dan disalin.",
      },
      {
        question: "Apakah file saya aman?",
        answer:
          "Ya. Teks yang kamu tulis tidak pernah meninggalkan halaman ini, termasuk isi berkas TXT yang diunggah.",
      },
    ],
  },
  "password-generator": {
    intro: [
      "Password yang kuat harus acak, panjang, dan unik untuk setiap akun. Utilo memakai crypto.getRandomValues dengan rejection sampling agar setiap karakter punya peluang yang adil tanpa bias.",
      "Hasil tidak pernah dikirim ke server dan tidak disimpan ke localStorage.",
    ],
    when: [
      {
        title: "Akun email, bank, dan cloud",
        text: "Buat password 16-24 karakter dengan kombinasi huruf besar, kecil, angka, dan simbol.",
      },
      {
        title: "API key atau token internal",
        text: "Atur panjang hingga 128 karakter untuk kebutuhan secret development.",
      },
    ],
    steps: [
      "Pilih panjang password (8-128 karakter).",
      "Aktifkan kombinasi huruf, angka, dan simbol.",
      "Tekan Buat password baru, lalu salin hasilnya.",
    ],
    limits: [
      "Minimal satu jenis karakter harus dipilih.",
      "Password yang dibuat tidak disimpan otomatis; simpan di password manager.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah password dikirim atau disimpan?",
        answer:
          "Tidak. Password dibuat langsung di perangkat memakai crypto.getRandomValues dan hanya tersimpan di memori selama halaman terbuka.",
      },
    ],
  },
  "json-formatter": {
    intro: [
      "API response dan file konfigurasi sering berbentuk satu baris panjang atau punya koma yang kurang. Utilo memvalidasi sintaks JSON, merapikan indentasi, atau memperkecil ukuran (minify) secara instan.",
    ],
    when: [
      {
        title: "Debug respons API",
        text: "Rapikan payload JSON mentah agar struktur object dan array mudah dibaca.",
      },
      {
        title: "Cek validitas sebelum deploy",
        text: "Temukan kesalahan tanda kutip atau koma berlebih sebelum file konfigurasi dipakai.",
      },
    ],
    steps: [
      "Tempel teks JSON ke kolom input.",
      "Pilih indentasi (2 spasi, 4 spasi, Tab, atau Minify).",
      "Salin hasil atau unduh sebagai file .json.",
    ],
    limits: [
      "Batas ukuran teks 2.000.000 karakter dan kedalaman maksimal 128 tingkat.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah data JSON saya dikirim ke server?",
        answer:
          "Tidak. Prosesnya selesai tanpa mengirim apa pun ke server.",
      },
    ],
  },
  "base64-url": {
    intro: [
      "Encode dan decode Base64 dengan dukungan UTF-8 penuh (termasuk emoji dan karakter non-ASCII), URL encoding, serta inspeksi header dan payload JWT.",
    ],
    when: [
      {
        title: "Inspeksi token JWT",
        text: "Lihat isi klaim (sub, exp, iat) dan status kedaluwarsa token tanpa mengirim token ke situs pihak ketiga.",
      },
      {
        title: "Encode parameter URL atau payload",
        text: "Ubah teks menjadi format aman untuk query string atau Base64 UTF-8.",
      },
    ],
    steps: [
      "Pilih mode operasi (Base64, URL, atau JWT Inspector).",
      "Tempel teks atau token di kolom input.",
      "Salin hasil yang langsung muncul.",
    ],
    limits: [
      "Batas panjang input 500.000 karakter.",
      "JWT Inspector hanya membaca header dan payload; verifikasi tanda tangan tetap harus dilakukan di server.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah JWT Inspector memverifikasi signature?",
        answer:
          "Tidak. Verifikasi tanda tangan kriptografis harus dilakukan oleh server dengan kunci rahasia atau public key resmi.",
      },
    ],
  },
  "hash-generator": {
    intro: [
      "Hitung digest kriptografis SHA-256, SHA-384, atau SHA-512 untuk teks maupun file lokal memakai Web Crypto API, lalu bandingkan langsung dengan checksum resmi.",
    ],
    when: [
      {
        title: "Verifikasi file unduhan",
        text: "Pastikan file installer atau ISO yang kamu unduh sama persis dengan checksum SHA-256 dari pembuatnya.",
      },
      {
        title: "Cek integritas teks atau payload",
        text: "Hasilkan hash heksadesimal cepat tanpa menginstal utilitas tambahan.",
      },
    ],
    steps: [
      "Pilih sumber Teks atau File, lalu pilih algoritma (SHA-256 disarankan).",
      "Masukkan teks atau pilih file dari perangkat.",
      "Opsional: tempel checksum resmi untuk mencocokkan hasilnya.",
    ],
    limits: [
      "Batas ukuran file 200 MB per proses.",
      "SHA-1 hanya tersedia untuk kompatibilitas checksum lama dan tidak disarankan untuk keamanan.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah file saya diunggah saat di-hash?",
        answer:
          "Tidak. File dibaca secara lokal dan hash dihitung dengan crypto.subtle.digest.",
      },
    ],
  },
  "word-counter": {
    intro: [
      "Tempel atau ketik teks ke area di bawah, lalu Utilo langsung menghitung jumlah kata, karakter, kalimat, paragraf, dan baris secara otomatis.",
      "Teks tidak dikirim ke server.",
    ],
    when: [
      {
        title: "Menulis esai atau laporan",
        text: "Pantau jumlah kata saat menulis esai, laporan, atau artikel agar memenuhi persyaratan minimum atau maksimum.",
      },
      {
        title: "Memeriksa panjang konten",
        text: "Pastikan caption media sosial, deskripsi produk, atau bio tidak melebihi batas karakter.",
      },
    ],
    steps: [
      "Tempel atau ketik teks di area teks.",
      "Statistik diperbarui secara langsung.",
      "Salin bagian teks tertentu jika perlu mengecek sebagian saja.",
    ],
    limits: [
      "Maksimal 100.000 karakter.",
      "Penghitungan kalimat menggunakan tanda titik, seru, dan tanya sebagai pemisah.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah teks saya disimpan?",
        answer:
          "Tidak. Teks tidak dikirim ke server mana pun.",
      },
    ],
  },
  "case-converter": {
    intro: [
      "Tempel teks, pilih format huruf yang diinginkan, lalu salin hasilnya. Konversi terjadi seketika tanpa perlu menekan tombol apa pun.",
      "Tersedia delapan format: KAPITAL, kecil, Title Case, Sentence case, camelCase, PascalCase, snake_case, dan kebab-case.",
    ],
    when: [
      {
        title: "Membersihkan teks hasil copy-paste",
        text: "Teks dari PDF atau web sering memiliki kapitalisasi yang tidak konsisten. Gunakan Sentence case untuk merapikannya.",
      },
      {
        title: "Konversi nama variabel",
        text: "Ubah nama variabel dengan cepat dari snake_case ke camelCase, atau sebaliknya.",
      },
    ],
    steps: [
      "Tempel atau ketik teks.",
      "Pilih format keluaran.",
      "Salin hasil yang sudah diubah.",
    ],
    limits: [
      "Maksimal 100.000 karakter.",
      "Title Case mengkapitalisasi setiap kata termasuk kata sambung.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah teks saya dikirim ke server?",
        answer: "Tidak. Tidak ada data yang dikirim ke server.",
      },
    ],
  },
  "timestamp-converter": {
    intro: [
      "Masukkan Unix timestamp dalam detik atau milidetik untuk melihat tanggal dan waktu yang sesuai. Atau masukkan tanggal untuk melihat Unix timestamp-nya.",
      "Cocok untuk debugging respons API, cek expired token JWT, atau mengonversi waktu di log server.",
    ],
    when: [
      {
        title: "Debug respons API",
        text: "Banyak API mengembalikan created_at atau expires_at sebagai Unix timestamp. Konversi ke tanggal agar mudah dibaca.",
      },
      {
        title: "Cek waktu expired token",
        text: "JWT dan token OAuth menyimpan exp sebagai Unix timestamp. Masukkan angkanya untuk tahu kapan token kedaluwarsa.",
      },
    ],
    steps: [
      "Masukkan Unix timestamp di kolom kiri, atau tanggal di kolom kanan.",
      "Hasil konversi langsung terlihat.",
      "Salin nilai yang kamu butuhkan.",
    ],
    limits: [
      "Mendukung timestamp hingga tahun 9999.",
      "Timestamp negatif (sebelum 1970) tidak didukung.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apa perbedaan detik dan milidetik?",
        answer:
          "Unix timestamp dalam detik adalah standar umum. Milidetik dipakai oleh JavaScript (Date.now()) dan beberapa database. Utilo mendeteksi satuan secara otomatis.",
      },
    ],
  },
  "color-converter": {
    intro: [
      "Masukkan kode warna dalam format HEX, RGB, atau HSL, lalu lihat nilai yang setara secara langsung. Konversi berlangsung tanpa mengirim data ke server.",
      "Cocok untuk desainer web yang berpindah antara Figma, Tailwind CSS, dan kode CSS.",
    ],
    when: [
      {
        title: "Konversi warna desain ke kode CSS",
        text: "Figma menampilkan warna dalam HEX. CSS modern sering memakai HSL. Konversi langsung tanpa perhitungan manual.",
      },
      {
        title: "Cek kontras warna",
        text: "Gunakan nilai L (lightness) di HSL sebagai panduan awal untuk memastikan teks cukup kontras di atas latar.",
      },
    ],
    steps: [
      "Masukkan nilai HEX, RGB, atau HSL.",
      "Nilai di format lain langsung diperbarui.",
      "Salin format yang kamu butuhkan.",
    ],
    limits: [
      "Hanya mendukung warna solid RGB. Alpha/opacity tidak dikonversi.",
      "Nilai HSL dibulatkan ke bilangan bulat.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah mendukung format oklch atau lch?",
        answer:
          "Belum. Saat ini Utilo mendukung HEX, RGB, dan HSL yang merupakan format paling umum untuk CSS dan desain web.",
      },
    ],
  },
  "unit-converter": {
    intro: [
      "Pilih kategori satuan, masukkan nilai, dan lihat konversi ke semua satuan sekaligus. Didukung 8 kategori: panjang, berat, suhu, luas, volume, kecepatan, waktu, dan data digital.",
    ],
    when: [
      { title: "Pelajaran fisika dan matematika", text: "Konversi satuan meter ke kaki, kilogram ke pon, Celsius ke Fahrenheit dalam hitungan detik." },
      { title: "Memasak dan resep", text: "Ubah cangkir ke mililiter, sendok makan ke mililiter, atau galon ke liter." },
      { title: "IT dan jaringan", text: "Konversi MB ke GB, Mbit ke Mbit/s untuk perencanaan bandwidth dan kapasitas." },
    ],
    steps: [
      "Pilih kategori satuan.",
      "Pilih satuan asal dan masukkan nilai.",
      "Pilih satuan tujuan dan lihat hasilnya.",
      "Tabel semua konversi tampil otomatis di bawah.",
    ],
    limits: [
      "Suhu menggunakan konversi affine yang akurat (bukan hanya faktor perkalian).",
      "Presisi dibatasi oleh floating-point 64-bit standar browser.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Apakah datanya dikirim ke server?", answer: "Tidak. Tidak ada data yang dikirim ke server." },
    ],
  },
  "percent-calc": {
    intro: [
      "Hitung persentase dengan lima mode: mencari X% dari Y, mencari persentase suatu bagian dari total, menghitung perubahan persentase, menambahkan persen, dan mengurangi persen.",
      "Langkah penghitungan ditampilkan di bawah hasil agar mudah dipahami dan diverifikasi.",
    ],
    when: [
      { title: "Hitung diskon belanja", text: "Gunakan mode Kurang X% untuk menghitung harga setelah diskon. Contoh: 500.000 dikurangi 20% = 400.000." },
      { title: "Nilai ujian", text: "Gunakan mode X adalah ?% dari Y untuk mencari nilai persentase dari skor yang didapat." },
      { title: "Kenaikan harga atau gaji", text: "Gunakan mode Naik/Turun % untuk menghitung persentase kenaikan atau penurunan." },
    ],
    steps: [
      "Pilih mode perhitungan yang sesuai.",
      "Masukkan nilai di kedua kolom.",
      "Hasil dan langkah penghitungan tampil otomatis.",
    ],
    limits: [
      "Nilai total nol tidak bisa dipakai sebagai pembagi.",
      "Nilai awal nol tidak bisa dipakai untuk perhitungan perubahan persentase.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Apakah bisa menghitung lebih dari satu perhitungan sekaligus?", answer: "Belum. Setiap perhitungan dilakukan satu per satu. Ganti mode dan nilai untuk kalkulasi berbeda." },
    ],
  },
  "lorem-ipsum": {
    intro: [
      "Buat teks dummy Lorem Ipsum untuk desain, prototipe, pengujian layout, atau keperluan pengembangan. Pratinjau teks tampil langsung saat kamu mengatur pengaturan.",
      "Tersedia tiga format: paragraf, kalimat, atau kata. Semua teks dihasilkan secara lokal.",
    ],
    when: [
      { title: "Mockup desain UI", text: "Isi area teks dengan konten dummy sebelum konten nyata tersedia." },
      { title: "Pengujian tipografi", text: "Lihat bagaimana font dan ukuran teks terlihat dengan konten yang realistis." },
      { title: "Prototipe web atau dokumen", text: "Cepat isi placeholder teks tanpa perlu menulis konten nyata." },
    ],
    steps: [
      "Pilih format keluaran: paragraf, kalimat, atau kata.",
      "Atur jumlah sesuai kebutuhan.",
      "Pratinjau langsung tampil di panel utama.",
      "Salin semua teks dengan tombol Salin atau Buat Ulang untuk variasi berbeda.",
    ],
    limits: [
      "Maksimal 50 paragraf, 200 kalimat, atau 2.000 kata per generasi.",
      "Teks dihasilkan dari kumpulan kata Latin klasik — bukan teks bermakna.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Apakah teks setiap kali berbeda?", answer: "Tekan tombol Buat Ulang untuk mendapatkan variasi teks baru dengan pengaturan yang sama." },
    ],
  },
  "table-to-csv": {
    intro: [
      "Punya data di Excel atau Google Sheets yang perlu dikonversi ke CSV? Cukup pilih dan salin seluruh tabel, tempel di sini, lalu unduh hasilnya sebagai CSV.",
      "Tidak perlu menginstal Excel, tidak perlu akun Google. Semua berjalan di browser.",
    ],
    when: [
      { title: "Ekspor data dari Sheets ke sistem lain", text: "Banyak sistem menerima import data dalam format CSV. Konversi tabel Sheets kamu dalam satu langkah." },
      { title: "Bersihkan dan format ulang data", text: "Pilih pemisah yang tepat dan aktifkan kutip semua sel untuk memastikan data bertipe teks tidak terkorupsi." },
      { title: "Bagikan data dalam format universal", text: "CSV bisa dibuka di hampir semua spreadsheet, database, dan tool analisis data." },
    ],
    steps: [
      "Salin data dari Excel atau Google Sheets.",
      "Tempel di area teks.",
      "Periksa pratinjau tabel — sesuaikan pemisah jika perlu.",
      "Isi nama file.",
      "Tekan Unduh CSV.",
    ],
    limits: [
      "Tabel sangat besar (lebih dari 100.000 baris) bisa memperlambat browser.",
      "Format sel khusus seperti warna atau rumus tidak ikut terbawa — hanya nilai teksnya.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Bagaimana cara menyalin dari Excel?", answer: "Pilih sel yang ingin dikonversi, tekan Ctrl+C, lalu tempel di area teks Utilo." },
      { question: "Kenapa datanya berantakan?", answer: "Coba ubah pemisah dari Auto ke Tab atau Koma sesuai sumber datamu." },
      { question: "Apakah BOM UTF-8 disertakan?", answer: "Ya. File CSV yang diunduh menyertakan BOM UTF-8 agar karakter non-Latin tampil benar di Excel." },
    ],
  },
  "signature-maker": {
    intro: [
      "Buat tanda tangan digital dengan tiga cara: gambar langsung di kanvas, ketik nama dan pilih font kursif, atau upload foto tanda tangan yang sudah ada.",
      "Hasil berupa file PNG transparan yang siap ditempel ke dokumen Word, PDF, email, atau presentasi. Semua proses terjadi di perangkatmu, tidak dikirim ke server.",
    ],
    when: [
      {
        title: "Tanda tangan dokumen digital",
        text: "Buat tanda tangan PNG sekali, lalu tempel ke PDF lewat alat Tanda Tangan PDF di Utilo, atau masukkan ke Word, Excel, atau Google Docs.",
      },
      {
        title: "Tanda tangan email profesional",
        text: "Tambahkan tanda tangan bergaya ke footer email sebagai gambar PNG.",
      },
      {
        title: "Tanda tangan untuk CPNS atau lamaran kerja",
        text: "Buat tanda tangan rapi dengan nama tercetak, lalu tempel ke formulir PDF atau dokumen Word.",
      },
    ],
    steps: [
      "Pilih cara membuat: Gambar, Teks, atau Upload.",
      "Gambar: coret tanda tangan di kanvas. Teks: ketik nama dan pilih font. Upload: seret foto tanda tangan.",
      "Atur warna tinta dan ukuran PNG.",
      "Tekan Buat Tanda Tangan untuk menghasilkan file PNG.",
      "Unduh PNG transparan atau salin langsung ke clipboard.",
    ],
    limits: [
      "Mode Gambar: hanya bisa dilakukan di halaman yang mendukung pointer events (mouse, stylus, atau layar sentuh).",
      "Mode Upload: latar putih dihilangkan otomatis — latar berwarna tidak dihilangkan.",
      "Tanda tangan digital ini bukan tanda tangan elektronik tersertifikasi (tidak memiliki sertifikat kriptografis).",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah tanda tangan saya dikirim ke server?",
        answer:
          "Tidak. Semua pembuatan tanda tangan terjadi secara lokal. Gambar tidak pernah meninggalkan perangkatmu.",
      },
      {
        question: "Bagaimana cara menggunakan PNG di PDF?",
        answer:
          "Unduh PNG dulu, lalu buka alat Tanda Tangan PDF di Utilo dan upload PNG tersebut sebagai tanda tangan.",
      },
    ],
  },
  "cv-builder": {
    intro: [
      "Pembuat CV ini menyusun tata letak untukmu. Kamu cukup mengisi data diri, pengalaman, pendidikan, dan keahlian, lalu memilih template, warna aksen, dan kerapatan isi.",
      "Pratinjau di samping mengikuti lebar kertas yang kamu pilih. Hasil akhirnya berupa PDF yang bisa langsung dilampirkan ke email atau portal lamaran.",
    ],
    when: [
      {
        title: "Melamar kerja lewat portal",
        text: "Banyak portal meminta CV dalam bentuk PDF dengan tata letak yang rapi. Isi data, unduh, lalu unggah ke portal.",
      },
      {
        title: "Merapikan CV lama",
        text: "Kalau CV lama mulai berantakan setelah ditambah pengalaman baru, susun ulang di sini dengan urutan yang lebih jelas.",
      },
      {
        title: "Melamar lewat email",
        text: "PDF yang dihasilkan memakai margin konsisten dan nama file yang jelas, sehingga mudah dikenali perekrut.",
      },
    ],
    steps: [
      "Isi nama lengkap dan kontak yang ingin ditampilkan.",
      "Tulis ringkasan singkat, pengalaman, pendidikan, keahlian, bahasa, dan sertifikasi.",
      "Pilih template, warna aksen, ukuran kertas, margin, dan kerapatan.",
      "Periksa pratinjau, lalu matikan bagian yang belum kamu isi.",
      "Tekan Buat PDF CV dan unduh hasilnya.",
    ],
    limits: [
      "CV dibuat dengan font standar PDF, jadi karakter di luar huruf Latin seperti emoji dan aksara non-Latin disederhanakan.",
      "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti muncul setelah PDF dibuat.",
      "Isian tersimpan sebagai draf di perangkat ini. Gunakan tombol Hapus draf jika memakai komputer bersama.",
      "Foto dipotong bulat dan hanya dipakai sebagai draf. Foto tidak dikirim ke mana pun.",
      "CV ini bukan penilaian kelayakan kerja. Isi dan urutan tetap keputusanmu.",
    ],
    privacy:
      "Isian CV disimpan sebagai draf di perangkat ini agar tidak hilang saat halaman ditutup. File PDF dibuat saat kamu menekan tombol dan tidak disimpan setelah sesi selesai.",
    faq: [
      {
        question: "Apakah CV-nya bisa diedit lagi?",
        answer:
          "Bisa. Isian tersimpan sebagai draf selama data situs tidak dihapus. Buka halaman ini lagi, ubah isinya, lalu buat PDF baru.",
      },
      {
        question: "Apakah ada watermark di hasil PDF?",
        answer:
          "Tidak ada cap atau watermark di dalam dokumen. Nama Utilo hanya muncul di nama file unduhan.",
      },
      {
        question: "Ukuran kertas apa yang tersedia?",
        answer:
          "A4, F4, dan Letter. A4 paling umum dipakai untuk lamaran kerja di Indonesia.",
      },
      {
        question: "Apakah foto wajib diisi?",
        answer:
          "Tidak. Foto bersifat opsional dan tampil bulat di sudut kanan atas. CV tetap rapi tanpa foto.",
      },
    ],
  },
  "invoice": {
    intro: [
      "Pembuat invoice ini menyusun tata letak untukmu. Kamu cukup mengisi data pengirim, klien, dan rincian barang atau jasa, lalu memilih tata letak, warna aksen, dan ukuran kertas.",
      "Pratinjau di samping mengikuti lebar kertas yang kamu pilih. Hasil akhirnya berupa PDF yang bisa langsung dikirim ke pelanggan.",
    ],
    when: [
      {
        title: "Menagih klien",
        text: "Kirim faktur rapi ke pelanggan setelah pekerjaan atau pesanan selesai, tanpa perlu mengatur tabel manual.",
      },
      {
        title: "Usaha kecil dan pekerja lepas",
        text: "Buat faktur berulang dengan nomor dan tanggal sendiri, lalu simpan PDF-nya sebagai arsip.",
      },
      {
        title: "Merapikan bukti transaksi",
        text: "Faktur PDF dengan rincian angka yang jelas lebih mudah dicocokkan saat pembukuan.",
      },
    ],
    steps: [
      "Isi nama usaha atau pengirim beserta alamat dan kontaknya.",
      "Isi nama klien dan detailnya.",
      "Tambahkan nomor faktur, tanggal terbit, jatuh tempo, dan mata uang.",
      "Isi rincian barang atau jasa beserta jumlah dan harga satuan.",
      "Pilih tata letak, warna aksen, dan ukuran kertas, lalu unduh PDF.",
    ],
    limits: [
      "Faktur dibuat dengan font standar PDF, jadi karakter di luar huruf Latin seperti emoji dan aksara non-Latin disederhanakan.",
      "Pratinjau mengikuti lebar kertas. Jumlah halaman pasti muncul setelah PDF dibuat.",
      "Harga dihitung dari angka yang kamu isi. Pemisah ribuan diabaikan, jadi 1.500.000 dan 1500000 diperlakukan sama.",
      "Isian tersimpan sebagai draf di perangkat ini. Gunakan tombol Hapus draf jika memakai komputer bersama.",
      "Faktur ini bukan dokumen pajak resmi. Isi dan format tetap keputusanmu.",
    ],
    privacy:
      "Isian faktur disimpan sebagai draf di perangkat ini agar tidak hilang saat halaman ditutup. File PDF dibuat saat kamu menekan tombol dan tidak disimpan setelah sesi selesai.",
    faq: [
      {
        question: "Apakah faktur bisa diedit lagi?",
        answer:
          "Bisa. Isian tersimpan sebagai draf selama data situs tidak dihapus. Buka halaman ini lagi, ubah isinya, lalu buat PDF baru.",
      },
      {
        question: "Apakah ada watermark di hasil PDF?",
        answer:
          "Tidak ada cap atau watermark di dalam dokumen. Nama Utilo hanya muncul di nama file unduhan.",
      },
      {
        question: "Bagaimana cara menghitung pajak dan diskon?",
        answer:
          "Diskon dikurangkan lebih dulu dari subtotal, lalu pajak dihitung dari sisa tersebut. Isi diskon sebagai nilai, bukan persen.",
      },
      {
        question: "Mata uang apa yang bisa dipakai?",
        answer:
          "Bebas. Kamu bisa menulis Rp, USD, atau kode lain. Utilo memakai pemisah ribuan mengikuti bahasa halaman.",
      },
    ],
  },
  "unlock-pdf": {
    intro: [
      "Punya PDF yang terkunci dan ingin menghapus proteksinya agar lebih mudah diakses? Masukkan password yang benar dan Utilo menghasilkan salinan PDF tanpa proteksi.",
      "Semua berjalan di perangkatmu. PDF dan password tidak pernah dikirim ke server.",
    ],
    when: [
      { title: "Buka PDF lama yang sudah dilupakan passwordnya", text: "Jika masih ingat passwordnya, hapus proteksi agar tidak perlu mengetik setiap kali membuka." },
      { title: "Bagikan PDF ke banyak orang", text: "Hapus password dari PDF agar penerima tidak perlu tahu password sebelum membukanya." },
      { title: "Proses PDF terkunci dengan alat lain", text: "Sebagian alat menolak PDF terkunci. Hapus passwordnya dulu, baru proses." },
    ],
    steps: [
      "Pilih satu PDF terkunci.",
      "Masukkan password PDF.",
      "Tekan Hapus Password.",
      "Unduh PDF tanpa password.",
    ],
    limits: [
      "Kamu harus mengetahui password yang benar — Utilo tidak bisa menebak atau membobol password.",
      "PDF tanpa proteksi tidak perlu diproses di sini.",
      "Satu PDF diproses per waktu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      { question: "Apakah Utilo bisa membuka PDF tanpa password?", answer: "Tidak. Utilo memerlukan password yang benar. Ini bukan alat pembobolan." },
      { question: "Apakah password saya dikirim ke server?", answer: "Tidak. Password hanya diproses di browser dan tidak pernah meninggalkan perangkatmu." },
      { question: "Apa yang terjadi jika password salah?", answer: "Proses gagal dan Utilo menampilkan pesan error. Coba lagi dengan password yang benar." },
    ],
  },
  "clean-text": {
    intro: [
      "Teks yang disalin dari PDF, situs web, atau spreadsheet sering membawa spasi ganda, baris kosong, baris kembar, bahkan karakter tak terlihat yang membuat format berantakan. Utilo membersihkan semuanya langsung saat kamu menempel.",
      "Pilih aturan yang ingin dipakai, lihat hasil dan statistiknya secara langsung, lalu salin atau unduh sebagai file .txt.",
    ],
    when: [
      {
        title: "Merapikan daftar dari spreadsheet",
        text: "Baris ganda dan spasi berlebih dari salinan Excel atau Google Sheets bisa dibersihkan sekali jalan, lalu diurutkan A-Z.",
      },
      {
        title: "Membersihkan catatan atau transkrip",
        text: "Tempel catatan rapat atau transkrip, hapus baris kosong dan spasi ganda agar mudah dibaca ulang.",
      },
      {
        title: "Membuang karakter tak terlihat",
        text: "Zero-width space dan penanda arah teks dari halaman web sering merusak format. Aktifkan hapus karakter tak terlihat untuk membersihkannya.",
      },
    ],
    steps: [
      "Tempel atau ketik teks di kotak masukan.",
      "Centang aturan rapikan yang diinginkan dan pilih urutan baris.",
      "Lihat hasil serta jumlah baris, duplikat, dan karakter yang dihapus.",
      "Salin hasil atau unduh sebagai .txt.",
    ],
    limits: [
      "Maksimal 100.000 karakter per proses agar halaman tetap responsif.",
      "Pengurutan memakai aturan bahasa Indonesia yang peka angka dan tidak membedakan huruf besar-kecil.",
      "Duplikat dibandingkan persis setelah spasi di ujung baris dipotong.",
      "Semua aturan aktif secara bawaan. Matikan salah satunya jika baris perlu dipertahankan.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah urutan baris bisa diubah?",
        answer:
          "Bisa. Pilih A-Z atau Z-A di panel pengaturan. Pilih Tidak untuk mempertahankan urutan asli.",
      },
      {
        question: "Kenapa sebagian baris ikut terhapus?",
        answer:
          "Pilihan hapus baris kosong dan duplikat aktif secara bawaan. Matikan salah satunya jika ingin mempertahankan baris tersebut.",
      },
      {
        question: "Apakah karakter tak terlihat selalu aman dihapus?",
        answer:
          "Yang dihapus hanya karakter kontrol dan format tak terlihat seperti zero-width space dan penanda arah. Huruf, angka, tanda baca, dan emoji tetap utuh.",
      },
    ],
  },
  "compare-text": {
    intro: [
      "Membandingkan dua versi dokumen, catatan, atau kode secara manual mudah melewatkan perubahan kecil. Utilo menandai bagian yang ditambah dan dihapus, lalu mempertahankan bagian yang sama sebagai konteks.",
      "Pilih mode per baris untuk kode dan daftar, atau per kata untuk paragraf. Semua perbandingan berjalan di browser tanpa mengirim teks ke server.",
    ],
    when: [
      {
        title: "Memeriksa revisi dokumen",
        text: "Tempel draf lama dan draf baru untuk melihat kalimat atau poin yang bertambah dan hilang.",
      },
      {
        title: "Membandingkan kode atau konfigurasi",
        text: "Mode per baris menampilkan baris yang ditambah dan dihapus layaknya diff, cocok untuk skrip dan daftar.",
      },
      {
        title: "Mengecek perubahan kecil di paragraf",
        text: "Mode per kata menyorot kata atau spasi yang berubah tanpa menandai seluruh paragraf.",
      },
    ],
    steps: [
      "Tempel teks asli di kotak kiri dan teks baru di kotak kanan.",
      "Pilih mode per baris atau per kata.",
      "Lihat perbedaan berwarna hijau dan merah beserta ringkasannya.",
      "Salin ringkasan perubahan bila perlu.",
    ],
    limits: [
      "Total kedua teks dibatasi 200.000 karakter dan 12.000 potongan.",
      "Mode per kata memecah teks berdasarkan spasi, jadi perbedaan spasi dan baris baru ikut terlihat.",
      "Perbandingan menandai tambahan dan penghapusan, bukan memindahkan blok teks yang berpindah tempat.",
      "Teks yang sangat berbeda panjangnya tetap dibandingkan, tetapi hasilnya bisa panjang dan padat.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apa bedanya mode per baris dan per kata?",
        answer:
          "Mode per baris membandingkan baris utuh dan menampilkan nomor baris lama dan baru. Mode per kata menandai kata yang berubah di dalam paragraf memakai garis bawah untuk tambahan dan coretan untuk penghapusan.",
      },
      {
        question: "Apakah teks saya dikirim ke server?",
        answer:
          "Tidak. Perbandingan dihitung di browser dan teks tidak disimpan atau dikirim ke mana pun.",
      },
      {
        question: "Apakah bisa menyalin ringkasan perbedaan?",
        answer:
          "Bisa. Tombol Salin ringkasan menyalin jumlah tambahan, penghapusan, dan bagian yang sama dalam satuan baris atau kata.",
      },
    ],
  },
  "remove-photo-metadata": {
    intro: [
      "Foto dari ponsel dan kamera sering menyimpan EXIF, koordinat GPS, model kamera, waktu pengambilan, hingga komentar di dalam file. Jika dibagikan apa adanya, data lokasi dan perangkat bisa ikut terbaca.",
      "Utilo memeriksa metadata yang tertanam, lalu menggambar ulang foto ke kanvas dan menyimpannya kembali tanpa metadata.",
    ],
    when: [
      {
        title: "Mengirim foto ke grup atau media sosial",
        text: "Buang koordinat GPS sebelum membagikan foto rumah, anak, atau acara pribadi.",
      },
      {
        title: "Melamar kerja atau mengirim portofolio",
        text: "Pastikan lokasi dan informasi perangkat tidak ikut terbawa di lampiran foto.",
      },
      {
        title: "Memeriksa metadata sebelum mengunggah",
        text: "Lihat jenis metadata yang ditemukan, seperti EXIF, GPS, XMP, komentar, atau profil warna, sebelum dihapus.",
      },
    ],
    steps: [
      "Pilih satu foto JPG, PNG, atau WebP.",
      "Lihat daftar metadata yang terdeteksi di gambar.",
      "Tekan Hapus metadata.",
      "Periksa laporan sebelum dan sesudah, lalu unduh foto bersih.",
    ],
    limits: [
      "Satu foto per proses, maksimal 25 MB.",
      "Gambar disimpan ulang sehingga kualitas visual sedikit berubah; JPG memakai kualitas 92% dan WebP 95%.",
      "PNG disimpan tanpa profil warna (ICC) agar metadata benar-benar bersih.",
      "Metadata yang dikenali meliputi EXIF, GPS, XMP, komentar, teks PNG, stempel waktu, dan profil ICC. Data lain di luar daftar tetap hilang karena gambar ditulis ulang.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah lokasi GPS benar-benar hilang?",
        answer:
          "Ya. Foto ditulis ulang dari piksel kanvas sehingga semua metadata, termasuk GPS, tidak ikut tersimpan. Laporan Sesudah memastikan tidak ada metadata tersisa.",
      },
      {
        question: "Mengapa ukuran file berubah?",
        answer:
          "Karena foto di-encode ulang. Ukuran bisa lebih kecil atau lebih besar tergantung format dan isi gambar.",
      },
      {
        question: "Apakah bisa menghapus metadata banyak foto sekaligus?",
        answer:
          "Saat ini satu foto per proses agar laporan sebelum dan sesudah tetap jelas.",
      },
    ],
  },
  "scan-qr": {
    intro: [
      "QR code di screenshot, foto kemasan, atau poster bisa dibaca tanpa mengunggah gambar ke layanan luar. Utilo memindai gambar di browser menggunakan jsQR.",
      "Pilih gambar JPG, PNG, atau WebP, lalu salin teksnya, unduh sebagai .txt, atau buka langsung jika isinya tautan http atau https.",
    ],
    when: [
      {
        title: "Membaca QR di screenshot",
        text: "Ambil screenshot QR code yang dikirim lewat chat, lalu baca isinya tanpa aplikasi tambahan.",
      },
      {
        title: "Menyalin tautan dari poster atau kemasan",
        text: "Buka tautan yang tersandi di QR tanpa mengetik alamat panjang secara manual.",
      },
      {
        title: "Memeriksa isi QR sebelum dibuka",
        text: "Lihat teks lengkap lebih dulu agar kamu tahu ke mana tautan mengarah sebelum membukanya.",
      },
    ],
    steps: [
      "Pilih satu gambar berisi QR code.",
      "Tekan Baca QR code.",
      "Salin teks hasil, unduh .txt, atau buka tautan yang terdeteksi.",
    ],
    limits: [
      "Hanya membaca QR code, bukan barcode satu dimensi.",
      "Gambar yang buram, terpotong, atau tertutup bisa gagal terbaca dan menampilkan pesan QR tidak ditemukan.",
      "Gambar besar diperkecil otomatis dan gambar kecil diperbesar hingga beberapa kali agar QR terbaca.",
      "Satu gambar per proses, maksimal 25 MB.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah gambar dikirim ke server?",
        answer:
          "Tidak. Seluruh proses pembacaan berjalan di browser dan tidak ada gambar atau isi QR yang dikirim ke mana pun.",
      },
      {
        question: "Kenapa QR tidak terbaca?",
        answer:
          "Pastikan seluruh pola QR terlihat, tidak terlalu miring, dan kontras dengan latar. Coba gambar yang lebih terang atau lebih dekat ke kode QR.",
      },
      {
        question: "Apakah tautan langsung dibuka otomatis?",
        answer:
          "Tidak. Tautan hanya ditampilkan sebagai tombol. Kamu yang memutuskan untuk membukanya di tab baru.",
      },
    ],
  },
  "date-calculator": {
    intro: [
      "Hitung berapa hari antara dua tanggal, tanggal berapa setelah ditambah 30 hari atau 3 bulan, hingga usia lengkap dengan hari lahir dan ulang tahun berikutnya.",
      "Semua perhitungan memakai kalender Gregorian dan tengah malam UTC agar tidak bergeser oleh zona waktu.",
    ],
    when: [
      {
        title: "Menghitung tenggat atau kontrak",
        text: "Cari tanggal jatuh tempo dengan menambah hari, minggu, bulan, atau tahun dari tanggal mulai.",
      },
      {
        title: "Menghitung usia",
        text: "Masukkan tanggal lahir dan tanggal acuan untuk melihat usia dalam tahun, bulan, dan hari.",
      },
      {
        title: "Mengetahui hari dalam minggu",
        text: "Lihat hari apa tanggal hasil jatuh dan berapa hari lagi menuju ulang tahun berikutnya.",
      },
    ],
    steps: [
      "Pilih mode: selisih tanggal, tambah/kurang, atau usia.",
      "Isi tanggal yang diperlukan. Pakai angka negatif untuk menghitung mundur.",
      "Hasil muncul otomatis lengkap dengan nama hari.",
    ],
    limits: [
      "Rentang tanggal yang didukung adalah tahun 1 sampai 9999.",
      "Penambahan bulan dan tahun memakai pembulatan akhir bulan: 31 Januari ditambah 1 bulan menjadi 28 atau 29 Februari.",
      "Tanggal acuan usia harus sama atau setelah tanggal lahir.",
      "Tanggal lahir 29 Februari dihitung menjadi 28 Februari pada tahun non-kabisat.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah akhir pekan dikecualikan?",
        answer:
          "Tidak. Semua hari kalender dihitung, termasuk Sabtu, Minggu, dan hari libur.",
      },
      {
        question: "Bagaimana jika menambah 1 bulan dari 31 Januari?",
        answer:
          "Hasilnya 28 Februari pada tahun biasa atau 29 Februari pada tahun kabisat, mengikuti jumlah hari bulan tujuan.",
      },
      {
        question: "Apakah tanggal yang saya masukkan disimpan?",
        answer:
          "Tidak. Perhitungan berjalan di browser dan tanggal tidak dikirim ke server.",
      },
    ],
  },
  "discount-calculator": {
    intro: [
      "Hitung harga akhir setelah diskon tunggal, diskon bertumpuk, dan pajak. Diskon tambahan dihitung dari harga yang sudah didiskon, bukan dijumlahkan langsung.",
      "Masukkan harga, persentase diskon, dan pajak opsional. Rincian setiap langkah langsung tampil.",
    ],
    when: [
      {
        title: "Memeriksa harga promo",
        text: "Cocokkan harga di keranjang belanja dengan hitungan diskon sebelum membayar.",
      },
      {
        title: "Menghitung diskon bertumpuk",
        text: "Voucher 20% ditambah diskon member 10% dihitung bertingkat seperti aturan toko.",
      },
      {
        title: "Menambah pajak",
        text: "Masukkan persentase pajak untuk melihat total akhir setelah diskon.",
      },
    ],
    steps: [
      "Masukkan harga awal.",
      "Isi diskon utama, diskon tambahan, dan pajak bila ada.",
      "Lihat rincian hemat dan harga akhir.",
      "Salin ringkasan harga bila perlu.",
    ],
    limits: [
      "Persentase diskon dan pajak dibatasi 0-100%; harga tidak boleh negatif.",
      "Input menerima koma atau titik desimal, termasuk pemisah ribuan gaya Indonesia.",
      "Hasil ditampilkan hingga dua angka desimal dan tidak memakai simbol mata uang.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah diskon tambahan dijumlahkan?",
        answer:
          "Tidak. Diskon tambahan dihitung dari harga setelah diskon utama. Diskon 20% lalu 10% menghasilkan diskon efektif 28%, bukan 30%.",
      },
      {
        question: "Bagaimana urutan pajak?",
        answer:
          "Pajak dihitung dari subtotal setelah semua diskon, lalu ditambahkan ke harga akhir.",
      },
      {
        question: "Apakah angka bisa memakai koma?",
        answer:
          "Bisa. Koma dan titik desimal diterima, termasuk format ribuan seperti 250.000,50.",
      },
    ],
  },
  "bmi-calculator": {
    intro: [
      "BMI (indeks massa tubuh) adalah perkiraan kasar untuk membandingkan berat badan dengan tinggi badan. Utilo menghitungnya dari berat dalam kg dan tinggi dalam cm.",
      "Hasil menampilkan nilai BMI, kategori dewasa WHO, rentang berat sehat, dan berapa kg untuk menuju rentang tersebut.",
    ],
    when: [
      {
        title: "Memantau berat badan",
        text: "Catat perubahan berat badan dari waktu ke waktu dan lihat posisinya di kategori WHO.",
      },
      {
        title: "Mengecek kategori BMI",
        text: "Ketahui apakah nilai BMI berada di kategori kurang, normal, kelebihan, atau obesitas.",
      },
      {
        title: "Mengetahui rentang berat sehat",
        text: "Lihat batas bawah dan atas berat badan sehat untuk tinggi badanmu.",
      },
    ],
    steps: [
      "Masukkan berat badan dalam kg.",
      "Masukkan tinggi badan dalam cm.",
      "Lihat nilai BMI, kategori, rentang sehat, dan saran berat.",
      "Salin ringkasan hasil bila perlu.",
    ],
    limits: [
      "Berat yang diterima 1-1.000 kg dan tinggi 30-300 cm.",
      "Kategori yang dipakai adalah kategori dewasa WHO: di bawah 18,5 kurang; 18,5-24,9 normal; 25-29,9 kelebihan; 30 atau lebih obesitas.",
      "BMI tidak membedakan massa otot dan lemak, dan kategori dewasa tidak berlaku untuk anak, remaja, ibu hamil, atau atlet.",
      "Hasil hanya perkiraan kasar dan bukan diagnosis medis.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bagaimana BMI dihitung?",
        answer:
          "Berat dalam kilogram dibagi kuadrat tinggi dalam meter. Contoh: 70 kg dengan tinggi 1,75 m menghasilkan BMI sekitar 22,9.",
      },
      {
        question: "Apakah BMI akurat untuk semua orang?",
        answer:
          "Tidak. BMI tidak membedakan otot dan lemak serta tidak berlaku untuk anak, remaja, ibu hamil, atau atlet. Konsultasikan dengan tenaga kesehatan untuk penilaian yang lebih tepat.",
      },
      {
        question: "Apakah data berat dan tinggi disimpan?",
        answer:
          "Tidak. Perhitungan berjalan di browser dan data tidak dikirim ke server.",
      },
    ],
  },
  ...OFFICE_TOOL_COPY,
  ...CREATIVE_TOOL_COPY,
};

export const HOME_FAQ: FaqItem[] = [
  {
    question: "Apakah file saya aman?",
    answer:
      "Ya. File hanya dipakai untuk proses yang kamu minta. Utilo tidak menyimpan file setelah sesi selesai dan tidak membagikannya ke pihak lain.",
  },
  {
    question: "Apakah Utilo gratis?",
    answer:
      "Ya, semua alat gratis dan tidak memerlukan akun. Isi dokumen tetap bersih, dan hanya nama file hasil yang ditandai Utilo.",
  },
  {
    question: "Apakah hasil kompres mengurangi kualitas?",
    answer:
      "Tergantung mode. Mode Tajam dan Seimbang mengubah halaman menjadi gambar. Mode Pertahankan teks menjaga teks tetap bisa dipilih, tetapi penurunan ukurannya lebih kecil.",
  },
  {
    question: "Format apa yang didukung?",
    answer:
      "PDF, JPG, PNG, dan WebP. HEIC dari iPhone perlu diubah ke JPG terlebih dahulu.",
  },
  {
    question: "Apakah ada batas ukuran?",
    answer:
      "Hingga 100 MB per PDF di desktop dan 50 MB di ponsel, serta 25 MB per gambar. Untuk file yang sangat besar, proses dalam beberapa bagian agar hasil tetap stabil.",
  },
];

export function getToolCopy(id: ToolId, locale: Locale = "id"): ToolCopy {
  return locale === "en" ? TOOL_COPY_EN[id] : TOOL_COPY[id];
}

export function getHomeFaq(locale: Locale = "id"): FaqItem[] {
  return locale === "en" ? HOME_FAQ_EN : HOME_FAQ;
}
