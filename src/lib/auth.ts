import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  appName: "CE-Route",
  database: drizzleAdapter(db, { provider: "mysql", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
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
  plugins: [nextCookies()],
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
