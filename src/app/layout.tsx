import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Overpass } from "next/font/google";
import { ServiceWorkerRegister } from "@/components/pwa/sw-register";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const overpass = Overpass({
  variable: "--font-overpass",
  subsets: ["latin", "latin-ext"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "CE-Route",
  description:
    "Bilgisayar mühendisliği öğrencileri için kişisel öğrenme yol haritası ve haftalık takip.",
  applicationName: "CE-Route",
  appleWebApp: { capable: true, title: "CE-Route", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14213d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: tema betiği sayfa çizilmeden önce <html>'e data-theme ekler
    <html lang="tr" className={`${overpass.variable} ${jetbrains.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
