import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "favicon.svg",
        "favicon-32.png",
        "apple-touch-icon.png",
        "logo-u.svg",
        "logo-u-paper.svg",
        "icon-192.png",
        "icon-512.png",
      ],
      manifest: {
        name: "Utilo",
        short_name: "Utilo",
        description: "Alat PDF dan gambar untuk kerja sehari-hari.",
        categories: ["utilities", "productivity"],
        shortcuts: [
          { name: "Kompres PDF", url: "/kompres-pdf" },
          { name: "Gabung PDF", url: "/gabung-pdf" },
          { name: "PDF ke JPG", url: "/pdf-ke-jpg" },
          { name: "Pas Foto", url: "/pas-foto" },
        ],
        theme_color: "#0F6B4A",
        background_color: "#F7F5EF",
        display: "standalone",
        start_url: "/",
        lang: "id",
        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff,woff2}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/assets\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
