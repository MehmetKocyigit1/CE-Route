"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import * as tasks from "@/lib/tasks";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const id = z.string().uuid();

function refresh() {
  revalidatePath("/panel");
  revalidatePath("/plan/[id]", "page");
}

export async function toggleTaskAction(taskId: string, done: boolean) {
  const user = await requireUser();
  await tasks.setTaskDone(user.id, id.parse(taskId), z.boolean().parse(done));
  refresh();
}

export async function postponeTaskAction(taskId: string) {
  const user = await requireUser();
  await tasks.postponeTask(user.id, id.parse(taskId));
  refresh();
}

export async function deleteTaskAction(taskId: string) {
  const user = await requireUser();
  await tasks.deleteTask(user.id, id.parse(taskId));
  refresh();
}

const addSchema = z.object({
  planId: id,
  title: z.string().trim().min(2, "Görev adı en az 2 karakter olmalı").max(200),
  dueDate: isoDate,
  estimatedMinutes: z.coerce.number().int().min(5).max(600),
});

export async function addTaskAction(_: unknown, form: FormData): Promise<{ error?: string; ok?: boolean }> {
  const user = await requireUser();
  const parsed = addSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  await tasks.addTask(user.id, parsed.data);
  refresh();
  return { ok: true };
}

export async function planWeekAction(planId: string, weekStart: string) {
  const user = await requireUser();
  await tasks.planWeek(user.id, id.parse(planId), isoDate.parse(weekStart));
  refresh();
}

const closeSchema = z.object({
  planId: id,
  weekStart: isoDate,
  note: z.string().max(1000).optional(),
  newWeeklyHours: z.coerce.number().int().min(1).max(60).optional(),
});

export async function closeWeekAction(_: unknown, form: FormData): Promise<{ error?: string; changes?: string[] }> {
  const user = await requireUser();
  const raw = Object.fromEntries(form);
  const parsed = closeSchema.safeParse({ ...raw, note: raw.note || undefined, newWeeklyHours: raw.newWeeklyHours || undefined });
  if (!parsed.success) return { error: "Form hatalı" };
  const { planId, weekStart, ...rest } = parsed.data;
  const r = await tasks.closeWeek(user.id, planId, weekStart, rest);
  refresh();
  return { changes: r.changes };
}
