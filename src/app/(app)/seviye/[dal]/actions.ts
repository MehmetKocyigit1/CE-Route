"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { GOALS } from "@/lib/constants";
import { requireUser } from "@/lib/auth";
import { createPlanFromAssessment } from "@/lib/plans";
import { todayIso } from "@/lib/dates";

const schema = z.object({
  branchId: z.string().min(1).max(64),
  goal: z.enum(GOALS),
  weeklyHours: z.number().int().min(1).max(60),
  studyDays: z.array(z.number().int().min(0).max(6)).min(1).max(7),
  selfLevels: z.record(z.string().max(120), z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])),
  answers: z.record(z.string().max(20), z.number().int().min(0).max(10)),
});

export type SubmitResult = { error?: string };

export async function submitAssessment(raw: unknown): Promise<SubmitResult> {
  const user = await requireUser();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: "Form eksik veya hatalı. Lütfen kontrol edin." };
  const planId = await createPlanFromAssessment({
    ...parsed.data,
    studyDays: [...new Set(parsed.data.studyDays)].sort(),
    userId: user.id,
    startDate: todayIso(),
  });
  redirect(`/plan/${planId}?yeni=1`);
}
