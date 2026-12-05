"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAccessToken, deleteAccessToken } from "@/lib/access-tokens";
import { checkKeyFormat, deleteApiKey, saveApiKey } from "@/lib/api-keys";
import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revokeOtherSessions, revokeSession, updateProfile } from "@/lib/account";
import { auth, getSession, requireUser } from "@/lib/auth";
import { isValidTimezone, WEEK_STARTS } from "@/lib/dates";
import { AI_PROVIDERS } from "@/lib/constants";
import { revokeConnection } from "@/lib/oauth-connections";

export async function createTokenAction(_: unknown, form: FormData): Promise<{ token?: string; error?: string }> {
  const user = await requireUser();
  const name = z.string().trim().min(1, "Bir ad ver (ör. Claude masaüstü)").max(80).safeParse(form.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  try {
    const token = await createAccessToken(user.id, name.data);
    revalidatePath("/ayarlar");
    return { token };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Anahtar oluşturulamadı" };
  }
}

export async function deleteTokenAction(id: string) {
  const user = await requireUser();
  await deleteAccessToken(user.id, z.string().uuid().parse(id));
  revalidatePath("/ayarlar");
}

export async function revokeConnectionAction(clientId: string) {
  const user = await requireUser();
  await revokeConnection(user.id, z.string().min(1).max(255).parse(clientId));
  revalidatePath("/ayarlar");
}

const provider = z.enum(AI_PROVIDERS);

export async function saveApiKeyAction(_: unknown, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  const p = provider.safeParse(form.get("provider"));
  const value = z.string().trim().min(1, "Anahtarı yapıştır").max(300).safeParse(form.get("key"));
  if (!p.success) return { error: "Sağlayıcı seç" };
  if (!value.success) return { error: value.error.issues[0].message };
  const formatError = checkKeyFormat(p.data, value.data);
  if (formatError) return { error: formatError };
  try {
    await saveApiKey(user.id, p.data, value.data);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Kaydedilemedi" };
  }
  revalidatePath("/ayarlar");
  revalidatePath("/plan/[id]", "page");
  return { ok: true };
}

export async function deleteApiKeyAction(p: string) {
  const user = await requireUser();
  await deleteApiKey(user.id, provider.parse(p));
  revalidatePath("/ayarlar");
  revalidatePath("/plan/[id]", "page");
}

/* ------------------------------------------------------------------ */
/* Profil, güvenlik ve hesap                                           */
/* ------------------------------------------------------------------ */

const profileSchema = z.object({
  name: z.string().trim().min(1, "Adını yaz").max(80, "Ad en fazla 80 karakter"),
  timezone: z.string().max(64).refine(isValidTimezone, "Geçersiz saat dilimi"),
  weekStartsOn: z.coerce.number().int().refine((n) => (WEEK_STARTS as readonly number[]).includes(n), "Geçersiz gün"),
});

export async function updateProfileAction(_: unknown, form: FormData): Promise<{ error?: string; changes?: string[] }> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  const changes = await updateProfile(user.id, parsed.data);
  revalidatePath("/", "layout");
  return { changes };
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Şu anki şifreni yaz"),
    newPassword: z.string().min(8, "Yeni şifre en az 8 karakter olmalı").max(128),
    confirm: z.string(),
    revokeOthers: z.literal("on").optional(),
  })
  .refine((d) => d.newPassword === d.confirm, { message: "Yeni şifreler aynı değil" });

export async function changePasswordAction(_: unknown, form: FormData): Promise<{ error?: string; ok?: boolean }> {
  const current = await getSession();
  if (!current) return { error: "Oturum bulunamadı" };
  const parsed = passwordSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  try {
    await auth.api.changePassword({
      body: { currentPassword: parsed.data.currentPassword, newPassword: parsed.data.newPassword },
      headers: await headers(),
    });
  } catch (e) {
    if (e instanceof APIError && /password/i.test(e.message)) return { error: "Şu anki şifre yanlış" };
    return { error: "Şifre değiştirilemedi" };
  }
  // Diğer oturumları biz kapatıyoruz; bu cihazdaki oturum açık kalır
  if (parsed.data.revokeOthers === "on") await revokeOtherSessions(current.user.id, current.session.id);
  revalidatePath("/ayarlar");
  return { ok: true };
}

export async function revokeSessionAction(sessionId: string) {
  const user = await requireUser();
  const current = await getSession();
  const id = z.string().min(1).max(64).parse(sessionId);
  if (current?.session.id === id) throw new Error("Bu cihazdan çıkmak için Çıkış düğmesini kullan");
  await revokeSession(user.id, id);
  revalidatePath("/ayarlar");
}

export async function revokeOtherSessionsAction() {
  const current = await getSession();
  if (!current) return;
  await revokeOtherSessions(current.user.id, current.session.id);
  revalidatePath("/ayarlar");
}

export async function deleteAccountAction(_: unknown, form: FormData): Promise<{ error?: string }> {
  const user = await requireUser();
  const password = z.string().min(1).safeParse(form.get("password"));
  const confirm = form.get("confirm");
  if (!password.success) return { error: "Şifreni yaz" };
  if (confirm !== user.email) return { error: "Onay için e-posta adresini aynen yaz" };
  try {
    await auth.api.deleteUser({ body: { password: password.data }, headers: await headers() });
  } catch (e) {
    if (e instanceof APIError && /password/i.test(e.message)) return { error: "Şifre yanlış" };
    console.error("Hesap silme hatası", e);
    return { error: "Hesap silinemedi" };
  }
  redirect("/?hesap=silindi");
}
