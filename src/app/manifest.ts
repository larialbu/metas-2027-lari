import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Metas 2027 — metas.laricode",
    short_name: "Metas 2027",
    description: "Espaço pessoal de organização para 2027 por Larissa Albuquerque",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f4",
    theme_color: "#141923",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/pwa-icon/192",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/pwa-icon/512",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
