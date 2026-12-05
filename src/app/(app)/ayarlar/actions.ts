"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAccessToken, deleteAccessToken } from "@/lib/access-tokens";
import { checkKeyFormat, deleteApiKey, saveApiKey } from "@/lib/api-keys";
import { requireUser } from "@/lib/auth";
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
