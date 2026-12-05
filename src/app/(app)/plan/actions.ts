"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type ImproveResult, improvePlan } from "@/lib/ai/improve";
import { AiError } from "@/lib/ai/providers";
import { requireUser } from "@/lib/auth";
import { AI_PROVIDERS, GOALS } from "@/lib/constants";
import { setPlanArchived, updatePlanSettings } from "@/lib/plan-settings";
import { answerReview, type ReviewResult } from "@/lib/reviews";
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

export async function startTimerAction(taskId: string) {
  const user = await requireUser();
  await tasks.startTimer(user.id, id.parse(taskId));
  refresh();
}

export async function stopTimerAction(taskId: string) {
  const user = await requireUser();
  await tasks.stopTimer(user.id, id.parse(taskId));
  refresh();
}

export async function answerReviewAction(reviewId: string, answers: number[]): Promise<{ result?: ReviewResult; error?: string }> {
  const user = await requireUser();
  const parsed = z.array(z.number().int().min(0).max(20)).max(10).safeParse(answers);
  if (!parsed.success) return { error: "Geçersiz cevap" };
  try {
    // Sayfa burada yenilenmez: sonuç ekranda kalsın, kullanıcı "Tamam" deyince yenilenir
    return { result: await answerReview(user.id, id.parse(reviewId), parsed.data) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Tekrar kaydedilemedi" };
  }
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

export async function improvePlanAction(
  _: unknown,
  form: FormData,
): Promise<{ result?: ImproveResult; error?: string }> {
  const user = await requireUser();
  const planId = id.safeParse(form.get("planId"));
  const provider = z.enum(AI_PROVIDERS).safeParse(form.get("provider"));
  const note = z.string().trim().max(500).optional().safeParse(form.get("note") || undefined);
  if (!planId.success || !provider.success || !note.success) return { error: "Geçersiz istek" };
  try {
    const result = await improvePlan(user.id, planId.data, provider.data, note.data);
    refresh();
    return { result };
  } catch (e) {
    if (e instanceof AiError) return { error: e.message };
    console.error("YZ iyileştirme hatası", e);
    return { error: "Beklenmeyen bir hata oldu, plan değişmedi." };
  }
}

const settingsSchema = z.object({
  planId: id,
  goal: z.enum(GOALS),
  weeklyHours: z.coerce.number().int().min(1, "Haftada en az 1 saat").max(60, "Haftada en fazla 60 saat"),
  studyDays: z.array(z.coerce.number().int().min(0).max(6)).min(1, "En az bir çalışma günü seç").max(7),
});

export async function updatePlanSettingsAction(
  _: unknown,
  form: FormData,
): Promise<{ error?: string; changes?: string[] }> {
  const user = await requireUser();
  const parsed = settingsSchema.safeParse({
    planId: form.get("planId"),
    goal: form.get("goal"),
    weeklyHours: form.get("weeklyHours"),
    studyDays: form.getAll("studyDays"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Form hatalı" };
  const { planId, ...input } = parsed.data;
  try {
    const changes = await updatePlanSettings(user.id, planId, input);
    refresh();
    return { changes };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Kaydedilemedi" };
  }
}

export async function setPlanArchivedAction(planId: string, archived: boolean) {
  const user = await requireUser();
  await setPlanArchived(user.id, id.parse(planId), z.boolean().parse(archived));
  refresh();
}
