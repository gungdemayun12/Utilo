import type { Locale } from "../lib/i18n/locale";

export const SITE_URL =
  import.meta.env.VITE_SITE_URL?.replace(/\/$/, "") ?? "https://utilo.vercel.app";

export type RouteSeo = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
};

export const ROUTE_SEO = {
  home: {
    title: "Utilo: Alat PDF, Gambar, dan Utilitas yang Praktis",
    description:
      "Kompres PDF ke 200 KB, gabung PDF, putar halaman, ubah gambar jadi PDF, plus alat utilitas untuk teks, angka, dan konversi. Gratis dan tanpa akun.",
    path: "/",
  },
  privacy: {
    title: "Kebijakan Privasi Utilo",
    description:
      "Cara Utilo menangani file dan data, apa yang disimpan, dan bagaimana hasil proses dikelola.",
    path: "/privasi",
  },
  terms: {
    title: "Syarat Penggunaan Utilo",
    description:
      "Ketentuan penggunaan alat PDF dan gambar Utilo, batas tanggung jawab, dan hal yang perlu kamu ketahui.",
    path: "/syarat",
  },
  about: {
    title: "Tentang Utilo",
    description:
      "Utilo adalah kumpulan alat PDF dan gambar untuk pekerjaan sehari-hari di Indonesia. Kenali prinsip dan batasnya.",
    path: "/tentang",
  },
  notFound: {
    title: "Halaman tidak ditemukan",
    description: "Alamat ini tidak ada atau sudah dipindahkan.",
    path: "/404",
    noindex: true,
  },
} satisfies Record<string, RouteSeo>;

const ROUTE_SEO_EN: Record<keyof typeof ROUTE_SEO, RouteSeo> = {
  home: {
    title: "Utilo: Practical PDF, Image, and Utility Tools",
    description:
      "Compress PDFs to 200 KB, merge PDFs, rotate pages, turn images into PDFs, plus utility tools for text, numbers, and conversions. Free, with no account required.",
    path: "/",
  },
  privacy: {
    title: "Utilo Privacy Policy",
    description:
      "How Utilo handles your files and preferences, what stays local, and how processed outputs work.",
    path: "/privasi",
  },
  terms: {
    title: "Utilo Terms of Use",
    description:
      "Basic terms for using Utilo PDF and image tools, responsibility limits, and what to keep in mind.",
    path: "/syarat",
  },
  about: {
    title: "About Utilo",
    description:
      "Utilo is a focused collection of PDF and image tools for everyday document work. Learn its principles and limits.",
    path: "/tentang",
  },
  notFound: {
    title: "Page not found",
    description: "This address does not exist or has been moved.",
    path: "/404",
    noindex: true,
  },
};

export function getRouteSeo(locale: Locale = "id"): Record<keyof typeof ROUTE_SEO, RouteSeo> {
  return locale === "en" ? ROUTE_SEO_EN : ROUTE_SEO;
}

export function toolSeo(
  tool: { seoTitle: string; seoDescription: string; route: string },
): RouteSeo {
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: tool.route,
  };
}
