"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAccessToken, deleteAccessToken } from "@/lib/access-tokens";
import { requireUser } from "@/lib/auth";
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
