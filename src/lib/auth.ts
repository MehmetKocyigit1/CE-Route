import "server-only";
import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { mcp } from "@better-auth/mcp";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import * as schema from "@/db/schema";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
/** Uzak MCP sunucusunun adresi; OAuth erişim anahtarları bu adrese bağlanır */
export const MCP_RESOURCE = `${baseURL}/api/mcp`;

export const auth = betterAuth({
  appName: "CE-Route",
  baseURL,
  // jwt eklentisinin /token ucu kullanılmıyor (MCP anahtarları OAuth ile verilir)
  disabledPaths: ["/token"],
  database: drizzleAdapter(db, { provider: "mysql", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  user: {
    // Profil ayarları; yalnızca Ayarlar sayfasındaki sunucu işlemleri değiştirir
    additionalFields: {
      timezone: { type: "string", defaultValue: "Europe/Istanbul", input: false },
      weekStartsOn: { type: "number", defaultValue: 0, input: false },
    },
    // Hesabı silme (KVKK): şifre doğrulanınca hesap ve ona bağlı bütün veri silinir (tablolarda ON DELETE CASCADE)
    deleteUser: { enabled: true },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 gün
    updateAge: 60 * 60 * 24, // günde bir yenilenir
  },
  advanced: {
    database: { generateId: () => crypto.randomUUID() },
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
  // nextCookies her zaman en sonda olmalı
  plugins: [
    // Uzak MCP + OAuth 2.1 (karar 3): Claude/ChatGPT gibi istemciler kullanıcı adına yetki alır
    jwt({ disableSettingJwtHeader: true }),
    mcp({
      loginPage: "/giris",
      consentPage: "/izin",
      resource: MCP_RESOURCE,
      refreshTokenReuseInterval: 0,
      // Erişim anahtarı JWT olduğu için iptalden sonra en fazla 1 saat geçerli kalır
      accessTokenExpiresIn: 60 * 60,
      // İstemciler kendini kaydedebilsin (Claude ve ChatGPT dinamik kayıt kullanıyor)
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
    }),
    // Yeni MCP istemcileri için adres tabanlı istemci kimliği (Client ID Metadata Document)
    cimd({ fetchClientMetadataResource, metadataProfile: "mcp-2026-07-28" }),
    nextCookies(),
  ],
});

/** Oturumu getirir (aynı istekte tekrar sorgulamaz). Oturum yoksa null. */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/** Oturum zorunlu sayfalar için: yoksa giriş sayfasına yollar. */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/giris");
  return session.user;
}
