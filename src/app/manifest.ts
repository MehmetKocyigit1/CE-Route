import type { MetadataRoute } from "next";

/** PWA: telefonda "Ana ekrana ekle" ile uygulama gibi açılır */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CE-Route",
    short_name: "CE-Route",
    description: "Kişisel öğrenme yol haritası ve haftalık takip.",
    lang: "tr",
    start_url: "/panel",
    scope: "/",
    display: "standalone",
    background_color: "#14213d",
    theme_color: "#14213d",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Bugünün görevleri", url: "/panel", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Keşfet", url: "/kesfet", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
