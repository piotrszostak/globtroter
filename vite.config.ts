import { svelte } from "@sveltejs/vite-plugin-svelte";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Adresy względne: ta sama paczka działa pod localhost:4173/ i pod piotrszostak.github.io/globtroter/.
  base: "./",
  // Wątek roboczy MapLibre jest modułem ES (new Worker(…, { type: "module" })).
  worker: { format: "es" },
  plugins: [
    svelte(),
    VitePWA({
      // Nowa wersja czeka na „Odśwież” (pasek w aplikacji), nic nie podmienia się w trakcie planowania.
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["ikony/ikona.svg", "ikony/apple-touch-icon.png"],
      manifest: {
        name: "Globtroter",
        short_name: "Globtroter",
        description: "Planer podróży, który działa bez sieci",
        lang: "pl",
        start_url: "./",
        scope: "./",
        display: "standalone",
        theme_color: "#1F3B4A",
        background_color: "#F7F3EA",
        icons: [
          { src: "ikony/ikona-192.png", sizes: "192x192", type: "image/png" },
          { src: "ikony/ikona-512.png", sizes: "512x512", type: "image/png" },
          { src: "ikony/ikona-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Pliki mapy regionów nie wchodzą do paczki aplikacji (pobierane osobno, docs/plany/mapa.md).
        // Fonty tylko z alfabetem łacińskim (z polskimi znakami); inne alfabety aplikacja nie wyświetla.
        // Fonty napisów i ikony mapy (mapa-zasoby/) też offline; sam plik mapy pobiera przycisk w planie.
        globPatterns: [
          "**/*.{js,css,html}",
          "**/*latin*.woff2",
          "mapa-zasoby/**/*.{pbf,png,json}",
          "miejsca/*.json",
        ],
      },
    }),
  ],
  test: {
    include: ["src/**/*.test.ts"],
  },
});
