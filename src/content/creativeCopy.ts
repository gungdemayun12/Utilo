import type { ToolCopy } from "./toolCopy";
import type { CreativeToolId } from "./creativeTools";

const PRIVACY_NOTE =
  "Utilo tidak menyimpan file setelah proses selesai. Hasil hanya tersedia selama halaman ini terbuka, dan file asli tidak diubah.";

export const CREATIVE_TOOL_COPY: Record<CreativeToolId, ToolCopy> = {
  "twibbon-maker": {
    intro: [
      "Twibbon dipakai untuk kampanye, wisuda, seminar, dan acara komunitas supaya foto profil terlihat seragam. Utilo menumpuk bingkai transparan di atas fotomu tanpa aplikasi desain, lengkap dengan bingkai bawaan bila belum punya file PNG sendiri.",
      "Unggah foto, tambahkan bingkai PNG bila ada, lalu atur posisi, zoom, rotasi, dan ukuran kanvas sampai pas. Semua diproses di browser dan hasilnya bisa diunduh sebagai PNG transparan atau JPG.",
    ],
    when: [
      {
        title: "Foto profil acara",
        text: "Buat twibbon wisuda, seminar, atau kampanye dengan bingkai PNG komunitas lalu unduh PNG siap pasang.",
      },
      {
        title: "Belum punya bingkai",
        text: "Pilih salah satu bingkai bawaan, ubah warnanya sesuai identitas acara, lalu sesuaikan posisi foto di dalamnya.",
      },
      {
        title: "Perlu latar transparan",
        text: "Gunakan foto dengan latar polos, aktifkan latar transparan, dan simpan PNG agar bingkai tetap bersih saat ditempel di mana saja.",
      },
    ],
    steps: [
      "Pilih foto, lalu tambahkan bingkai PNG kustom bila punya.",
      "Pilih bingkai bawaan atau atur bingkai kustom yang diunggah.",
      "Sesuaikan ukuran kanvas, latar, zoom, posisi, dan rotasi foto.",
      "Atur kepekatan dan warna bingkai, lalu pilih format PNG atau JPG.",
      "Tekan Buat twibbon dan unduh hasilnya.",
    ],
    limits: [
      "Satu foto dan satu bingkai diproses setiap kali membuat twibbon.",
      "Ukuran gambar maksimal 25 MB per file, kanvas 256–4096 px per sisi.",
      "Bingkai kustom sebaiknya PNG berlatar transparan agar foto tetap terlihat.",
      "Latar transparan hanya tersimpan pada format PNG; JPG selalu memakai latar warna.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah bingkai PNG saya ikut terunggah?",
        answer:
          "Tidak. Foto dan bingkai hanya dibaca di perangkatmu, lalu digambar ke kanvas browser. Tidak ada file yang dikirim ke server.",
      },
      {
        question: "Apakah bisa membuat twibbon tanpa bingkai PNG?",
        answer:
          "Bisa. Tersedia sembilan bingkai bawaan seperti klasik, floral, polaroid, pita, emas, dan kampus yang warnanya bisa diatur sesuka hati.",
      },
      {
        question: "Format apa yang sebaiknya dipilih untuk foto profil?",
        answer:
          "Pilih PNG bila kamu memakai latar transparan. Pilih JPG untuk ukuran file lebih kecil dengan latar berwarna penuh.",
      },
      {
        question: "Apakah bingkai kustom selalu menutupi bingkai bawaan?",
        answer:
          "Ya. Saat file bingkai kustom terpasang, bingkai kustom itulah yang dipakai di atas foto. Hapus file bingkai untuk kembali memakai bingkai bawaan.",
      },
    ],
  },
  "photo-collage": {
    intro: [
      "Kolase dan photostrip adalah cara cepat merangkum banyak momen dalam satu gambar. Utilo menyusun foto-fotomu ke grid rapi dengan tema warna dan pola latar yang bisa diganti, termasuk gaya floral, minimal, dan film.",
      "Pilih tata letak grid atau atur kolom dan baris sendiri hingga 16 sel, lalu tambahkan judul, nama, caption, dan tanggal. Semua diproses di browser dan bisa diunduh sebagai PNG atau JPG.",
    ],
    when: [
      {
        title: "Photostrip acara dan sekolah",
        text: "Susun tiga sampai empat foto dalam strip vertikal, beri nama dan tanggal, lalu cetak atau bagikan sebagai gambar.",
      },
      {
        title: "Ucapan dan album kenangan",
        text: "Gunakan tema floral atau gelap elegan untuk kartu ucapan, ulang tahun, dan rekap perjalanan bersama teman.",
      },
      {
        title: "Konten media sosial",
        text: "Pilih kanvas persegi, potret, atau cerita supaya kolase langsung pas di unggahan dan story.",
      },
    ],
    steps: [
      "Pilih beberapa foto, lalu atur urutannya dengan tombol naik dan turun.",
      "Tentukan tata letak grid atau isi kolom dan baris kustom.",
      "Pilih tema, pola latar, dan warna bila ingin menimpa tema.",
      "Atur jarak, sudut foto, bingkai, bayangan, serta teks judul, caption, dan tanggal.",
      "Pilih foto untuk mengatur zoom dan posisinya, lalu unduh PNG atau JPG.",
    ],
    limits: [
      "Maksimal 16 foto dan 16 sel grid (kolom dan baris 1–8).",
      "Ukuran gambar maksimal 25 MB per file, total 200 MB per proses.",
      "Kanvas kustom berkisar 256–4096 px per sisi.",
      "Foto yang melebihi jumlah sel hanya foto pertama sesuai urutan yang dipakai.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Bisakah mengatur posisi setiap foto secara terpisah?",
        answer:
          "Bisa. Pilih foto pada daftar foto di panel pengaturan, lalu geser zoom, posisi horizontal, dan posisi vertikal khusus untuk foto tersebut.",
      },
      {
        question: "Apakah latar pola bisa diganti di luar tema?",
        answer:
          "Bisa. Pilihan pola latar berisi opsi ikut tema atau pola tertentu seperti polos, titik, garis miring, bunga, dedaunan, konfeti, bintang, dan gelombang.",
      },
      {
        question: "Berapa jumlah sel grid maksimal?",
        answer:
          "Total sel dibatasi 16 agar foto tetap terbaca. Kamu bisa memilih preset sampai 4 × 2 atau mengatur kombinasi kustom seperti 1 × 4 dan 2 × 4.",
      },
      {
        question: "Apakah hasil kolase selalu memakai latar penuh?",
        answer:
          "Ya. Latar selalu diisi warna dan pola tema, sehingga hasil JPG maupun PNG tampil rapi tanpa area bening.",
      },
    ],
  },
  "image-to-gif": {
    intro: [
      "GIF berguna untuk animasi kecil, stiker, tunjuk langkah, atau lelucon gambar berurutan. Utilo mengubah tumpukan gambar menjadi GIF beranimasi langsung di browser tanpa mengunggah apa pun ke server.",
      "Atur urutan frame, durasi tiap frame kalau perlu berbeda, ukuran keluaran, jumlah warna, latar, dan berapa kali animasi mengulang. Pratinjau berjalan langsung di halaman sebelum kamu mengunduh file .gif.",
    ],
    when: [
      {
        title: "Animasi berurutan",
        text: "Gabungkan beberapa gambar atau tangkapan layar menjadi animasi dengan durasi yang mudah diatur.",
      },
      {
        title: "Stiker dan reaksi",
        text: "Buat GIF persegi kecil untuk stiker chat dengan latar polos dan jumlah warna hemat ukuran.",
      },
      {
        title: "Tutorial singkat",
        text: "Tampilkan langkah-langkah sebagai frame berurutan, beri jeda lebih lama pada langkah penting, lalu bagikan GIF-nya.",
      },
    ],
    steps: [
      "Pilih beberapa gambar; urutkan frame dengan tombol naik dan turun.",
      "Pilih durasi seragam atau aktifkan durasi khusus per frame.",
      "Atur ukuran, mode muat, warna latar, jumlah warna, dan pengulangan.",
      "Putar pratinjau untuk memeriksa urutan dan tempo animasi.",
      "Tekan Buat GIF, lalu unduh file .gif hasilnya.",
    ],
    limits: [
      "Minimal satu dan maksimal 50 frame per GIF, masing-masing maksimal 25 MB.",
      "Durasi tiap frame 20–10.000 ms; nilai dibulatkan ke satuan 10 ms sesuai format GIF.",
      "Sisi gambar keluaran 32–1600 px; jumlah warna 64, 128, atau 256.",
      "GIF memakai palet warna terbatas sehingga gradien halus bisa tampak bergaris.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah semua frame bisa punya durasi berbeda?",
        answer:
          "Bisa. Matikan opsi durasi seragam, lalu isi durasi dalam milidetik untuk setiap frame pada daftar frame.",
      },
      {
        question: "Apa arti pilihan asli, persegi, dan kustom?",
        answer:
          "Asli mengikuti bentuk gambar pertama dengan sisi terpanjang maksimal 1600 px. Preset angka membuat kanvas persegi, sedangkan kustom membebaskan lebar dan tinggi.",
      },
      {
        question: "Bagaimana pengaturan pengulangan bekerja?",
        answer:
          "Pilih terus berulang untuk animasi tanpa henti, sekali putar untuk tanpa pengulangan, atau 2, 3, dan 5 kali sesuai kebutuhan.",
      },
      {
        question: "Mengapa GIF terlihat lebih berat dari gambar aslinya?",
        answer:
          "GIF menyimpan banyak frame. Kurangi jumlah frame, perkecil ukuran, atau pakai 64–128 warna untuk menekan ukuran file.",
      },
    ],
  },
  "greeting-card": {
    intro: [
      "Kartu ucapan, undangan, dan kutipan jadi lebih personal saat warna, pola, dan tipografinya selaras. Utilo menyediakan sepuluh tema siap pakai dengan latar berpola, dari krem elegan dan floral hingga malam berbintang dan konfeti meriah.",
      "Tulis label, judul, isi, dan footer, pilih font serta ukuran huruf, lalu tambahkan foto latar dengan efek redup bila ingin. Hasil kartu bisa diunduh sebagai PNG atau JPG dalam rasio persegi, potret, cerita, atau lanskap.",
    ],
    when: [
      {
        title: "Ucapan ulang tahun dan pernikahan",
        text: "Pilih tema floral atau klasik, tulis ucapan, dan atur foto pasangan sebagai latar dengan efek redup lembut.",
      },
      {
        title: "Kutipan inspirasional",
        text: "Buat kartu kutipan bermerek dengan tipografi script atau serif, tanda kutip besar, dan bingkai ornamen.",
      },
      {
        title: "Undangan digital",
        text: "Susun label acara, judul, detail waktu, dan footer dalam format potret atau cerita siap kirim ke tamu.",
      },
    ],
    steps: [
      "Pilih tema, pola latar, dan rasio kanvas yang diinginkan.",
      "Tambahkan foto latar bila perlu, lalu atur tingkat peredupnya.",
      "Tulis label, judul, isi, dan footer, lalu pilih font serta ukurannya.",
      "Atur perataan, kapitalisasi, tanda kutip, padding, bingkai, dan warna.",
      "Pilih format PNG atau JPG, tekan Buat kartu, lalu unduh hasilnya.",
    ],
    limits: [
      "Tidak ada foto latar pun kartu tetap bisa dibuat.",
      "Foto latar maksimal 25 MB per file; kanvas kustom 256–4096 px per sisi.",
      "Teks yang sangat panjang dapat terpotong atau mendorong blok isi ke bawah; ringkas kalimat bila perlu.",
      "Format PNG dan JPG saja yang tersedia untuk kartu.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Berapa tema yang tersedia?",
        answer:
          "Ada sepuluh tema: Elegant, Floral Rose, Sage, Midnight, Sunset, Ocean, Lavender, Terracotta, Mono, dan Festive. Setiap tema punya pola latar serta kombinasi warna sendiri.",
      },
      {
        question: "Bisakah memakai foto sebagai latar?",
        answer:
          "Bisa. Unggah satu foto, lalu geser tingkat peredup untuk mencampur foto dengan warna latar tema agar teks tetap nyaman dibaca.",
      },
      {
        question: "Apakah warna tema bisa ditimpa?",
        answer:
          "Bisa. Atur warna latar, aksen, dan teks secara terpisah. Tekan tombol kembali ke tema untuk memakai warna bawaan lagi.",
      },
      {
        question: "Apakah font script membutuhkan koneksi internet?",
        answer:
          "Tidak. Semua font yang tersedia sudah dibundel bersama halaman ini sehingga kartu tetap bisa dibuat secara offline.",
      },
    ],
  },
  "image-watermark": {
    intro: [
      "Watermark melindungi foto dari pemakaian tanpa izin dan memperjelas pemilik karya. Utilo bisa menempelkan teks atau logo dengan kontrol lengkap: font, warna, transparansi, rotasi, garis tepi, bayangan, hingga pola berulang menutupi seluruh gambar.",
      "Untuk banyak file sekaligus, pilih hingga 50 gambar. Pengaturan yang sama diterapkan ke semua gambar dengan orientasi dan proporsi masing-masing; hasilnya bisa diunduh satu per satu atau sebagai satu file ZIP.",
    ],
    when: [
      {
        title: "Foto produk dan portofolio",
        text: "Bubuhkan nama studio atau logo di sudut bawah, lalu proses semua foto katalog sekaligus.",
      },
      {
        title: "Draf untuk klien",
        text: "Gunakan watermark teks besar dengan transparansi dan rotasi untuk menandai gambar pratinjau.",
      },
      {
        title: "Perlindungan menyeluruh",
        text: "Aktifkan pola berulang dengan jarak rapat agar watermark tersebar di seluruh permukaan gambar.",
      },
    ],
    steps: [
      "Pilih satu atau beberapa gambar, lalu tentukan mode teks atau logo.",
      "Tulis teks atau unggah logo PNG, lalu atur font, ukuran, warna, dan transparansi.",
      "Atur rotasi, garis tepi, bayangan, serta posisi atau mode pola berulang.",
      "Pilih format keluaran dan kualitas, lalu periksa pratinjau.",
      "Tekan proses, lalu unduh satu file atau semua hasil dalam ZIP.",
    ],
    limits: [
      "Maksimal 50 gambar per proses, masing-masing maksimal 25 MB dan total 200 MB.",
      "Ukuran gambar asli dipertahankan; tidak ada perubahan dimensi.",
      "Mode logo memerlukan gambar logo dengan latar transparan agar rapi, meski PNG maupun JPG bisa dipakai.",
      "Format WebP mengikuti dukungan browser untuk penyimpanan kanvas.",
    ],
    privacy: PRIVACY_NOTE,
    faq: [
      {
        question: "Apakah ukuran dan kualitas gambar berubah?",
        answer:
          "Dimensi gambar tetap sama. Kualitas hanya berpengaruh saat menyimpan sebagai JPG atau WebP; PNG dan format asli disimpan sesuai pilihanmu.",
      },
      {
        question: "Bagaimana cara membuat watermark tersebar di seluruh gambar?",
        answer:
          "Aktifkan opsi pola berulang, lalu atur jarak antar watermark. Pola otomatis mengulang teks atau logo ke seluruh bidang gambar.",
      },
      {
        question: "Apakah semua gambar dalam batch bisa diunduh sekaligus?",
        answer:
          "Ya. Saat lebih dari satu gambar diproses, Utilo menyiapkan tombol Unduh semua (ZIP) berisi semua hasil.",
      },
      {
        question: "Bisakah menentukan posisi bebas selain sembilan titik?",
        answer:
          "Bisa. Pilih posisi Kustom, lalu atur posisi horizontal dan vertikal dalam persen terhadap lebar dan tinggi gambar.",
      },
    ],
  },
};
