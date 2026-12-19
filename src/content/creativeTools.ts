import {
  Clapperboard,
  Frame,
  LayoutGrid,
  PartyPopper,
  Stamp,
  type LucideIcon,
} from "lucide-react";

export type CreativeToolId =
  | "twibbon-maker"
  | "photo-collage"
  | "image-to-gif"
  | "greeting-card"
  | "image-watermark";

export type CreativeToolDefinition = {
  id: CreativeToolId;
  route: string;
  name: string;
  wordmark: string;
  description: string;
  detail: string;
  icon: LucideIcon;
  category: "image";
  h1: string;
  seoTitle: string;
  seoDescription: string;
};

export const CREATIVE_TOOLS: CreativeToolDefinition[] = [
  {
    id: "twibbon-maker",
    route: "/pembuat-twibbon",
    name: "Pembuat Twibbon",
    wordmark: "Twibbon",
    description:
      "Pasang foto ke bingkai twibbon, atur posisi, lalu unduh PNG atau JPG.",
    detail:
      "Unggah bingkai PNG sendiri atau pakai bingkai bawaan. Atur zoom, rotasi, ukuran kanvas, warna latar, dan latar transparan.",
    icon: Frame,
    category: "image",
    h1: "Buat twibbon dengan bingkai sendiri atau bawaan.",
    seoTitle: "Pembuat Twibbon Online: Pasang Foto ke Bingkai, Unduh PNG",
    seoDescription:
      "Buat twibbon dari foto dan bingkai PNG sendiri. Atur posisi, zoom, rotasi, latar transparan, dan ukuran kanvas, lalu unduh PNG atau JPG. Gratis di browser tanpa unggah.",
  },
  {
    id: "photo-collage",
    route: "/kolase-foto",
    name: "Kolase & Photostrip Foto",
    wordmark: "Kolase",
    description:
      "Susun banyak foto jadi kolase atau photostrip dengan tema dan teks.",
    detail:
      "Pilih hingga 16 foto, atur grid, tema, bingkai, dan teks nama atau tanggal. Cocok untuk photostrip, ucapan, dan album.",
    icon: LayoutGrid,
    category: "image",
    h1: "Susun kolase dan photostrip yang rapi.",
    seoTitle: "Kolase Foto & Photostrip Online: Grid, Tema, Teks",
    seoDescription:
      "Buat kolase dan photostrip dari hingga 16 foto. Pilih grid, tema bunga atau minimal, atur jarak, bingkai, teks nama, dan tanggal, lalu unduh PNG atau JPG.",
  },
  {
    id: "image-to-gif",
    route: "/gambar-ke-gif",
    name: "Pembuat GIF dari Gambar",
    wordmark: "GIF",
    description:
      "Gabungkan beberapa gambar jadi GIF beranimasi dengan durasi per frame.",
    detail:
      "Atur urutan frame, durasi tiap frame, ukuran, warna, latar, dan pengulangan. Pratinjau langsung lalu unduh file GIF.",
    icon: Clapperboard,
    category: "image",
    h1: "Ubah kumpulan gambar menjadi GIF beranimasi.",
    seoTitle: "Pembuat GIF dari Gambar Online: Frame, Delay, Loop",
    seoDescription:
      "Buat GIF dari hingga 50 gambar. Atur urutan, durasi tiap frame, ukuran, jumlah warna, latar, dan pengulangan. Pratinjau langsung dan unduh GIF tanpa unggah.",
  },
  {
    id: "greeting-card",
    route: "/kartu-ucapan",
    name: "Kartu Ucapan & Kutipan",
    wordmark: "Kartu",
    description:
      "Desain kartu ucapan, undangan, atau kutipan dengan tema dan teks lengkap.",
    detail:
      "Pilih tema, pola, rasio, foto latar, bingkai, dan tipografi. Atur label, judul, isi, dan footer lalu unduh PNG atau JPG.",
    icon: PartyPopper,
    category: "image",
    h1: "Buat kartu ucapan dan kutipan yang siap dibagikan.",
    seoTitle: "Pembuat Kartu Ucapan & Kutipan Online: Tema, Foto, Font",
    seoDescription:
      "Buat kartu ucapan, undangan, atau kutipan dengan 10 tema, pola latar, foto dengan efek dim, pilihan font, dan bingkai. Unduh PNG atau JPG, diproses di browser.",
  },
  {
    id: "image-watermark",
    route: "/watermark-gambar",
    name: "Watermark Gambar",
    wordmark: "Watermark",
    description:
      "Beri watermark teks atau logo pada satu atau banyak gambar.",
    detail:
      "Atur font, warna, transparansi, rotasi, bayangan, posisi, atau pola berulang. Proses hingga 50 gambar lalu unduh ZIP.",
    icon: Stamp,
    category: "image",
    h1: "Beri watermark pada gambar tanpa aplikasi tambahan.",
    seoTitle: "Watermark Gambar Online: Teks, Logo, Batch & ZIP",
    seoDescription:
      "Tambahkan watermark teks atau logo ke gambar. Atur posisi, ukuran, transparansi, rotasi, garis tepi, bayangan, dan pola berulang. Proses batch hingga 50 gambar dengan unduhan ZIP.",
  },
];
