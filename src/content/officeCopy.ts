import type { ToolCopy } from "./toolCopy";
import type { OfficeToolId } from "./officeTools";

const PRIVACY_NOTE =
  "Utilo tidak menyimpan file setelah proses selesai. Hasil hanya tersedia selama halaman ini terbuka, dan file asli tidak diubah.";

export const OFFICE_TOOL_COPY: Record<OfficeToolId, ToolCopy> = {
  "word-to-pdf": {
    intro: [
      "Banyak portal lamaran, kampus, dan instansi hanya menerima PDF. Kalau dokumenmu masih DOCX, Utilo membaca struktur Word-nya lalu menyusun ulang judul, paragraf, daftar, dan tabel menjadi halaman PDF yang bisa dikirim.",
      "File DOCX tetap di perangkatmu. Hasil PDF bisa diunduh langsung, dan file aslinya tidak diubah.",
    ],
    when: [
      {
        title: "Portal minta PDF, filemu masih DOCX",
        text: "Pilih dokumen Word, atur kertas dan nomor halaman, lalu unduh PDF siap unggah.",
      },
      {
        title: "Kirim dokumen lewat email atau chat",
        text: "PDF lebih aman dibuka di perangkat lain tanpa risiko tata letak bergeser karena versi Word berbeda.",
      },
      {
        title: "Cetak arsip",
        text: "Pakai ukuran A4, F4, atau Letter, lalu tambahkan nomor halaman untuk arsip yang lebih rapi.",
      },
    ],
    steps: [
      "Pilih berkas Word (.docx).",
      "Tentukan ukuran kertas dan apakah perlu nomor halaman.",
      "Tekan Word ke PDF.",
      "Unduh file PDF.",
    ],
    limits: [
      "Hanya mendukung .docx. File .doc lama simpan ulang sebagai .docx dulu.",
      "Gambar, kotak teks, dan grafik kompleks tidak ikut digambar; isi teks tetap dipindahkan. Jumlah gambar yang dilewati dilaporkan setelah proses.",
      "Tata letak dibuat ulang dengan font pengganti, jadi hasilnya tidak selalu identik dengan tampilan di Word.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah file DOCX saya diunggah?",
        answer: "Tidak. Semua pembacaan dan penyusunan PDF terjadi di browser, tanpa server.",
      },
      {
        question: "Kenapa hasilnya sedikit berbeda dari di Word?",
        answer: "Utilo menyusun ulang halaman dengan font bawaan PDF. Ukuran, spasi, dan posisi tabel bisa bergeser tipis, tetapi isi teks tetap sama.",
      },
      {
        question: "Apakah file .doc bisa diubah?",
        answer: "Belum. Buka file .doc di Word, Google Docs, atau LibreOffice, simpan sebagai .docx, lalu proses di sini.",
      },
    ],
  },
  "word-to-text": {
    intro: [
      "Kalau kamu hanya butuh isi tulisannya, mengubah Word ke teks biasa jauh lebih ringan daripada membuka dan menyalin satu per satu. Utilo membaca paragraf, item daftar, dan sel tabel, lalu menggabungkannya menjadi file .txt.",
      "Hasilnya berupa teks polos tanpa format. Cocok untuk ditempel ke formulir, dihitung, atau diolah lagi di tempat lain.",
    ],
    when: [
      {
        title: "Menyalin isi ke formulir daring",
        text: "Ambil teks dari dokumen panjang lalu tempel ke kolom jawaban tanpa membawa format yang bikin error.",
      },
      {
        title: "Menghitung atau mengolah kata",
        text: "Gunakan hasil .txt untuk masuk ke alat hitung kata, ubah kapital, atau skrip pengolahan teks.",
      },
      {
        title: "Mengarsipkan naskah",
        text: "Simpan versi teks polos dari dokumen agar mudah dicari dan dibuka di aplikasi apa pun.",
      },
    ],
    steps: [
      "Pilih berkas Word (.docx).",
      "Tekan Word ke Teks.",
      "Unduh file .txt.",
    ],
    limits: [
      "Format teks, warna, tabel, dan gambar tidak ikut. Sel tabel ditulis berjeda tab per baris.",
      "Hanya mendukung .docx; simpan ulang file .doc lama terlebih dahulu.",
      "Dokumen yang hanya berisi gambar atau hasil pindai tidak punya teks untuk diambil.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah formatnya dipertahankan?",
        answer: "Tidak. Hasilnya teks polos berurutan: judul, paragraf, daftar, lalu baris tabel. Ini sengaja agar bisa ditempel ke mana saja.",
      },
      {
        question: "Apakah ada batas jumlah kata?",
        answer: "Tidak ada batas khusus. Batas ukuran file mengikuti dokumen Word yang didukung, yaitu 50 MB.",
      },
      {
        question: "Bagaimana dengan tabel?",
        answer: "Setiap baris tabel menjadi satu baris teks, dan setiap sel dipisahkan dengan tab.",
      },
    ],
  },
  "word-extract-pages": {
    intro: [
      "Word tidak menyimpan nomor halaman tetap di dalam file. Panjang halaman baru dihitung saat dokumen dibuka, dan hasilnya bisa bergeser tergantung font serta versi aplikasi. Karena itu, tidak ada tombol yang bisa langsung memotong halaman dari DOCX.",
      "Utilo menyelesaikan masalah ini dengan dua tahap: mengubah DOCX menjadi PDF terlebih dahulu supaya batas halamannya pasti, lalu meminta kamu memilih halaman yang mau diambil. Hasil akhirnya berupa PDF berisi halaman pilihan.",
    ],
    when: [
      {
        title: "Mengirim satu bab dari laporan",
        text: "Ambil halaman tertentu tanpa perlu mengirim seluruh dokumen ke pihak lain.",
      },
      {
        title: "Melampirkan halaman lampiran",
        text: "Pilih halaman lampiran saja untuk digabung dengan formulir pendaftaran.",
      },
      {
        title: "Memeriksa jumlah halaman dulu",
        text: "Konversi awal menunjukkan berapa halaman PDF yang dihasilkan sebelum kamu memilih.",
      },
    ],
    steps: [
      "Pilih berkas Word (.docx), lalu atur kertas dan nomor halaman jika perlu.",
      "Tekan Siapkan halaman untuk mengubahnya menjadi PDF.",
      "Tulis halaman yang diambil, misalnya 1, 3-5, atau 8. Kamu bisa memakai tombol cepat atau mengeklik thumbnail.",
      "Tekan Ambil halaman, lalu unduh PDF.",
    ],
    limits: [
      "Halaman mengikuti hasil konversi PDF Utilo, bukan pembagian halaman di Microsoft Word. Font pengganti bisa membuat jumlah halaman sedikit berbeda.",
      "Hasil berupa PDF, bukan DOCX, karena DOCX tidak bisa menyimpan potongan halaman secara stabil.",
      "Gambar dan tata letak kompleks disederhanakan, sama seperti pada Word ke PDF.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Kenapa harus diubah ke PDF dulu?",
        answer: "Karena DOCX tidak menyimpan batas halaman tetap. PDF punya halaman pasti, jadi potongan halaman bisa dipilih dengan tepat.",
      },
      {
        question: "Apakah hasilnya bisa diedit di Word?",
        answer: "Hasil berupa PDF. Jika perlu versi Word, jalankan lagi PDF ke Word pada hasilnya.",
      },
      {
        question: "Bagaimana kalau jumlah halamannya berbeda dari Word?",
        answer: "Itu mungkin terjadi karena Utilo memakai font pengganti. Jika perlu hasil persis, ekspor PDF dari Word dulu, lalu gunakan Pisah PDF.",
      },
    ],
  },
  "pptx-to-pdf": {
    intro: [
      "Presentasi PowerPoint sering perlu dibagikan dalam bentuk PDF agar bisa dibuka tanpa PowerPoint dan tanpa perubahan tata letak. Utilo membaca setiap slide sesuai urutan, mengambil judul, poin, dan teks tabel, lalu menatanya menjadi halaman PDF.",
      "Satu slide menjadi satu halaman. File .pptx asli tetap di perangkatmu dan tidak diubah.",
    ],
    when: [
      {
        title: "Membagikan materi presentasi",
        text: "Kirim PDF yang ringan dan bisa dibuka siapa saja sebagai lampiran email atau chat.",
      },
      {
        title: "Mencetak handout",
        text: "Setiap slide menjadi satu halaman dengan judul dan poin yang tersusun rapi.",
      },
      {
        title: "Mengarsipkan slide",
        text: "Simpan isi presentasi dalam format yang mudah dibaca dan dicetak.",
      },
    ],
    steps: [
      "Pilih berkas presentasi (.pptx).",
      "Tekan PowerPoint ke PDF.",
      "Unduh PDF berisi satu halaman per slide.",
    ],
    limits: [
      "Hanya mendukung .pptx. Presentasi .ppt lama simpan ulang sebagai .pptx dulu.",
      "Gambar, grafik, bagan, dan animasi tidak digambar. Yang dipindahkan adalah teks judul, poin, dan isi tabel.",
      "Ukuran halaman mengikuti rasio slide, misalnya 16:9 atau 4:3.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah gambar di slide ikut masuk?",
        answer: "Belum. Utilo memindahkan teks dan tabel. Jika gambar penting, ekspor PDF langsung dari PowerPoint.",
      },
      {
        question: "Apakah urutan slide dipertahankan?",
        answer: "Ya. Utilo membaca daftar slide sesuai urutan di file presentasi.",
      },
      {
        question: "Kenapa teksnya saja yang diubah?",
        answer: "Agar proses tetap cepat dan berjalan di perangkat tanpa mesin rendering berat. Teks tetap bisa dibaca dan dicari di PDF.",
      },
    ],
  },
  "xlsx-to-csv": {
    intro: [
      "CSV lebih mudah dibuka oleh sistem lain, diunggah ke portal, atau diolah dengan skrip. Utilo membaca workbook Excel, menampilkan daftar sheet, lalu mengeluarkan isi sheet pilihan sebagai CSV yang rapi.",
      "Nilai tanggal dan angka diformat agar tetap terbaca. Kamu bisa mengunduh satu sheet sebagai CSV, atau semua sheet sekaligus dalam satu ZIP.",
    ],
    when: [
      {
        title: "Mengunggah data ke sistem lain",
        text: "Banyak portal dan basis data hanya menerima CSV. Ambil sheet yang perlu tanpa mengubah Excel aslinya.",
      },
      {
        title: "Mengolah data dengan skrip",
        text: "Pilih pemisah koma atau tab sesuai alat yang akan membaca datanya.",
      },
      {
        title: "Mengirim ringkasan antar tim",
        text: "Bagikan satu sheet tertentu dalam format ringan yang bisa dibuka di aplikasi apa pun.",
      },
    ],
    steps: [
      "Pilih berkas Excel (.xlsx).",
      "Pilih sheet yang mau diambil, atau pilih semua sheet.",
      "Tentukan pemisah kolom: koma, titik koma, tab, atau pipa.",
      "Tekan Excel ke CSV lalu unduh. Jika lebih dari satu sheet, hasilnya ZIP.",
    ],
    limits: [
      "Hanya mendukung .xlsx. File .xls lama simpan ulang sebagai .xlsx dulu.",
      "Rumus diganti dengan nilai terakhir yang tersimpan di file; perhitungan ulang tidak dilakukan.",
      "Grafik, gambar, komentar, dan pengaturan tampilan tidak ikut ke CSV.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Sheet mana yang dipilih?",
        answer: "Bisa sheet tertentu, atau semua sheet. Jika ada beberapa sheet, masing-masing menjadi file CSV di dalam ZIP.",
      },
      {
        question: "Apakah tanggal tetap terbaca?",
        answer: "Ya. Sel bertipe tanggal diubah menjadi format YYYY-MM-DD, dengan jam jika ada.",
      },
      {
        question: "Bagaimana dengan pemisah desimal?",
        answer: "Nilai angka ditulis apa adanya dengan titik desimal. Pilih pemisah kolom yang cocok dengan aplikasi tujuanmu.",
      },
    ],
  },
  "csv-to-xlsx": {
    intro: [
      "Kalau kamu punya data tabel mentah dalam format CSV atau TXT, Utilo menyusunnya menjadi workbook Excel (.xlsx) yang bisa dibuka di Excel, Google Sheets, atau LibreOffice.",
      "Pemisah kolom dideteksi otomatis, angka disimpan sebagai angka, dan baris judul dibuat tebal supaya langsung nyaman dibaca.",
    ],
    when: [
      {
        title: "Menerima ekspor data mentah",
        text: "Ubah file CSV dari sistem lama menjadi Excel supaya tim bisa memeriksa dan memfilternya.",
      },
      {
        title: "Merapikan catatan berjeda tab",
        text: "Tempel data berjeda tab ke .txt, lalu ubah jadi spreadsheet dengan kolom yang pas.",
      },
      {
        title: "Melanjutkan pengolahan di Excel",
        text: "Setelah menjadi .xlsx, kamu bisa menambah rumus, pivot, dan format sendiri.",
      },
    ],
    steps: [
      "Pilih berkas CSV atau TXT.",
      "Biarkan pemisah kolom dideteksi otomatis, atau pilih manual.",
      "Tentukan apakah baris pertama adalah judul.",
      "Tekan CSV ke Excel, lalu unduh file .xlsx.",
    ],
    limits: [
      "CSV tidak menyimpan tipe data, jadi semua sel awalnya dibaca sebagai teks. Angka sederhana dikenali otomatis; persen, mata uang, dan tanggal tetap teks.",
      "Nama sheet mengikuti nama file, dipotong maksimal 31 karakter.",
      "Data berukuran sangat besar tetap dibatasi 50 MB per file.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bagaimana pemisah kolom dikenali?",
        answer: "Utilo mencoba koma, titik koma, tab, dan pipa lalu memilih yang paling konsisten antar baris. Kamu tetap bisa memilih manual.",
      },
      {
        question: "Apakah angka simpan nol di depan?",
        answer: "Ya. Nilai seperti 0012 disimpan sebagai teks supaya nol di depannya tidak hilang.",
      },
      {
        question: "Bisa tidak memasang judul tebal?",
        answer: "Bisa. Matikan pilihan Baris pertama adalah judul sebelum memproses.",
      },
    ],
  },
  "text-to-word": {
    intro: [
      "Catatan, draf, atau naskah berformat teks polos bisa dijadikan dokumen Word (.docx) tanpa harus menyalin satu per satu ke Word. Utilo menyusun baris demi baris dan mengenali judul serta daftar dari penanda sederhana.",
      "Hasilnya dokumen .docx yang bisa dibuka di Word, Google Docs, atau LibreOffice dan diedit seperti biasa.",
    ],
    when: [
      {
        title: "Rapikan catatan rapat",
        text: "Tempel catatan berantakan, beri tanda # untuk judul dan - untuk poin, lalu unduh dokumen rapi.",
      },
      {
        title: "Membuat draf surat atau laporan",
        text: "Tulis isi di kotak teks, atur huruf dan ukuran kertas, lalu unduh sebagai .docx.",
      },
      {
        title: "Mengubah TXT jadi Word",
        text: "Buka file teks .txt, lalu jadikan .docx agar bisa diberi format lanjutan.",
      },
    ],
    steps: [
      "Tulis atau tempel teks, atau pilih file .txt.",
      "Pilih huruf, ukuran teks, dan ukuran kertas.",
      "Biarkan deteksi judul aktif, lalu beri # untuk judul dan - untuk daftar.",
      "Tekan Teks ke Word, lalu unduh dokumen .docx.",
    ],
    limits: [
      "Penanda judul hanya huruf # di awal baris (#, ##, ###). Tanda * di awal baris juga dianggap poin daftar, bukan huruf miring.",
      "Baris daftar memakai simbol bulatan di awal paragraf, bukan penomoran otomatis Word.",
      "Gambar dan tabel tidak bisa dibuat dari teks polos.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisakah memuat file .txt?",
        answer: "Bisa. Tekan Muat file teks untuk memilih file .txt, .md, atau .log, lalu isinya masuk ke kotak teks.",
      },
      {
        question: "Apakah judul otomatis dibuat?",
        answer: "Ya, jika deteksi judul aktif. Baris berawalan # menjadi Heading 1, ## menjadi Heading 2, dan ### menjadi Heading 3.",
      },
      {
        question: "Apakah teks dipotong per halaman?",
        answer: "Tidak. Word mengatur pindah halaman sendiri saat dokumen dibuka, jadi teks mengalir sesuai panjangnya.",
      },
    ],
  },
  "csv-to-json": {
    intro: [
      "Kalau data tabel perlu dipakai di aplikasi, API, atau skrip, JSON lebih mudah dibaca daripada CSV. Secara bawaan Utilo membaca baris pertama sebagai nama kolom lalu mengubah setiap baris menjadi objek; kamu juga bisa memilih bentuk array berisi nilai.",
      "Hasil JSON bisa langsung diunduh, disalin, atau dilihat pratinjaunya sebelum disimpan.",
    ],
    when: [
      {
        title: "Menyiapkan data untuk API",
        text: "Ubah hasil ekspor spreadsheet menjadi array objek JSON siap tempel ke kode atau alat uji.",
      },
      {
        title: "Memindahkan data ke database NoSQL",
        text: "Dokumen JSON lebih alami untuk database berbasis dokumen dibanding CSV.",
      },
      {
        title: "Memeriksa isi tabel",
        text: "Lihat pratinjau JSON rapi untuk memastikan kolom dan baris sudah terbaca dengan benar.",
      },
    ],
    steps: [
      "Pilih berkas CSV atau TXT.",
      "Tentukan pemisah kolom.",
      "Pilih bentuk keluaran: array of objects atau array of arrays.",
      "Atur baris judul dan format rapi sesuai kebutuhan.",
      "Tekan CSV ke JSON, lalu unduh file .json.",
    ],
    limits: [
      "Semua nilai ditulis sebagai string atau angka sederhana; tanggal tidak diubah otomatis menjadi objek tanggal.",
      "Pada bentuk objek tanpa baris judul, nama properti dipakai kolom1, kolom2, dan seterusnya.",
      "Pada bentuk objek, baris yang kolomnya lebih sedikit tetap diisi properti kosong agar bentuknya konsisten.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bagaimana nama properti ditentukan?",
        answer: "Dari baris pertama. Nama yang sama atau kosong diberi akhiran angka agar tidak saling menimpa.",
      },
      {
        question: "Apakah angka dikenali?",
        answer: "Ya. Nilai seperti 42 atau 3.14 ditulis sebagai angka, sedangkan sisanya sebagai teks.",
      },
      {
        question: "Bisakah hasilnya berupa array of arrays?",
        answer:
          "Bisa. Pilih bentuk Array di panel pengaturan untuk menulis tiap baris sebagai array nilai.",
      },
    ],
  },
  "xlsx-to-pdf": {
    intro: [
      "Excel nyaman untuk menghitung, tetapi PDF lebih aman dikirim atau dicetak karena tata letaknya tidak bergeser. Utilo membaca workbook .xlsx, menyusun setiap sheet menjadi tabel di halaman PDF, dan mengulang baris judul di setiap halaman.",
      "Pilih sheet, ukuran kertas A4, F4, atau Letter, orientasi, serta skala kolom. Semua proses berjalan di browser tanpa mengunggah file.",
    ],
    when: [
      {
        title: "Mengirim laporan ke atasan atau klien",
        text: "Ubah sheet laporan menjadi PDF rapi agar tampil sama di perangkat mana pun.",
      },
      {
        title: "Mencetak data untuk arsip",
        text: "Atur kertas dan orientasi agar kolom muat, lalu tambahkan nomor halaman.",
      },
      {
        title: "Mengunggah dokumen ke portal",
        text: "Banyak portal hanya menerima PDF. Konversi spreadsheet tanpa perlu membuka Excel.",
      },
    ],
    steps: [
      "Pilih berkas Excel (.xlsx).",
      "Pilih sheet tertentu atau semua sheet.",
      "Atur kertas, orientasi, skala kolom, dan nomor halaman.",
      "Tekan Excel ke PDF lalu unduh hasilnya.",
    ],
    limits: [
      "Hanya mendukung .xlsx. File .xls lama simpan ulang sebagai .xlsx dulu.",
      "Rumus diganti nilai terakhir yang tersimpan; perhitungan ulang tidak dilakukan.",
      "Grafik dan gambar tidak digambar; hanya isi sel teks dan angka yang dipindahkan.",
      "Karakter yang tidak didukung font PDF disederhanakan dan jumlahnya dilaporkan setelah proses.",
      "Skala Muat halaman mengecilkan semua kolom agar muat dalam lebar halaman; Utamakan terbaca memakai huruf lebih besar dan bisa membagi kolom lebar ke beberapa halaman.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah rumus dihitung ulang?",
        answer:
          "Tidak. Utilo memakai nilai terakhir yang tersimpan di file. Jika baru mengubah rumus, buka dan simpan ulang di Excel terlebih dahulu.",
      },
      {
        question: "Bagaimana baris judul ditangani?",
        answer:
          "Baris pertama sheet dianggap judul kolom dan diulang di bagian atas setiap halaman, dengan gaya tebal.",
      },
      {
        question: "Bisakah semua sheet sekaligus diubah?",
        answer:
          "Bisa. Pilih Semua sheet. Setiap sheet dimulai di halaman baru dengan judul sheet sebagai judul bagian.",
      },
    ],
  },
  "xlsx-to-json": {
    intro: [
      "Data spreadsheet sering perlu dipakai di aplikasi, API, atau skrip. Utilo membaca workbook .xlsx, lalu mengubah isi sheet menjadi JSON yang rapi dalam bentuk array of objects atau array of arrays.",
      "Pilih sheet, atur baris judul, dan lihat pratinjau JSON sebelum mengunduh file .json.",
    ],
    when: [
      {
        title: "Menyiapkan data untuk API",
        text: "Ubah tabel Excel menjadi array objek JSON yang siap ditempel ke kode atau alat uji.",
      },
      {
        title: "Memindahkan data ke database NoSQL",
        text: "Dokumen JSON lebih alami untuk database berbasis dokumen dibanding spreadsheet.",
      },
      {
        title: "Memeriksa isi workbook",
        text: "Lihat pratinjau JSON untuk memastikan kolom, angka, dan baris sudah terbaca dengan benar.",
      },
    ],
    steps: [
      "Pilih berkas Excel (.xlsx).",
      "Pilih sheet tertentu atau semua sheet.",
      "Pilih bentuk array of objects atau array of arrays.",
      "Atur baris judul dan format rapi, lalu tekan Excel ke JSON.",
    ],
    limits: [
      "Hanya mendukung .xlsx. File .xls lama simpan ulang sebagai .xlsx dulu.",
      "Rumus diganti nilai terakhir yang tersimpan; tanggal tetap ditulis sebagai teks.",
      "Angka sederhana menjadi angka JSON, sedangkan angka sangat panjang tetap teks agar tidak kehilangan presisi.",
      "Jika semua sheet dipilih dan lebih dari satu sheet berisi data, hasilnya objek JSON dengan nama sheet sebagai kunci.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bagaimana nama properti ditentukan?",
        answer:
          "Dari baris judul. Nama yang kosong atau ganda diberi akhiran angka agar tidak saling menimpa.",
      },
      {
        question: "Apakah tanggal berubah jadi objek tanggal?",
        answer:
          "Tidak. Tanggal dari Excel ditulis sebagai teks format YYYY-MM-DD agar tidak bergeser karena zona waktu.",
      },
      {
        question: "Bisakah hasilnya berupa array of arrays?",
        answer:
          "Bisa. Pilih bentuk Array of arrays di panel pengaturan untuk menulis setiap baris sebagai array nilai.",
      },
    ],
  },
  "json-to-csv": {
    intro: [
      "JSON cocok untuk aplikasi, tetapi untuk dibuka di Excel atau dibagikan sebagai tabel, CSV lebih nyaman. Utilo membaca file .json lalu menyusun baris dan kolom yang bisa langsung dibuka di spreadsheet.",
      "Mendukung array objek, array baris, objek tunggal, dan daftar nilai. Pratinjau CSV tampil sebelum kamu mengunduh.",
    ],
    when: [
      {
        title: "Membuka data JSON di Excel atau Sheets",
        text: "Ubah ekspor JSON menjadi CSV agar tim bisa memeriksa, memfilter, dan membuat pivot.",
      },
      {
        title: "Memindahkan data dari API",
        text: "Tempel respons API berupa array objek lalu unduh sebagai tabel CSV.",
      },
      {
        title: "Merapikan data bersarang",
        text: "Objek bertingkat diratakan menjadi kolom dengan nama berpunkt, seperti alamat.kota.",
      },
    ],
    steps: [
      "Pilih berkas JSON (.json).",
      "Pilih pemisah kolom: koma, titik koma, tab, atau pipa.",
      "Atur baris judul dan perataan objek bertingkat.",
      "Tekan JSON ke CSV, lalu unduh file .csv.",
    ],
    limits: [
      "Teks JSON dibatasi sekitar 8 juta karakter per file.",
      "JSON harus berupa array atau objek, bukan teks atau angka lepas.",
      "Nilai null ditulis kosong, sedangkan objek atau array yang tidak diratakan ditulis sebagai teks JSON.",
      "Jika perataan dimatikan, objek bertingkat ditulis sebagai teks JSON di satu sel.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bentuk JSON apa saja yang didukung?",
        answer:
          "Array objek, array berisi array baris, satu objek, dan daftar nilai seperti [1, 2, 3]. Semua bentuk ditulis menjadi tabel yang sesuai.",
      },
      {
        question: "Bagaimana objek bertingkat ditangani?",
        answer:
          "Secara bawaan kunci digabung dengan titik, misalnya nama.depan menjadi satu kolom. Matikan ratakan objek jika ingin menyimpannya sebagai teks JSON.",
      },
      {
        question: "Mengapa muncul error JSON tidak valid?",
        answer:
          "Periksa koma berlebih, tanda kutip yang hilang, atau teks di luar kurung siku atau kurawal. Utilo menampilkan pesan bila isi file tidak bisa dibaca sebagai JSON.",
      },
    ],
  },
};
