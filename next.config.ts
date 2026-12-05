import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Sayfaların neredeyse hepsi giriş yapan kullanıcıya özel (oturum çerezi okunuyor),
  // bu yüzden önceden render (Cache Components) kapalı; her istek sunucuda işlenir.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
