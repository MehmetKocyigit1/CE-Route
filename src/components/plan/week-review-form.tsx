"use client";

import { useActionState } from "react";
import { closeWeekAction } from "@/app/(app)/plan/actions";
import { Button } from "@/components/ui/button";

export function WeekReviewForm({
  planId,
  weekStart,
  weeklyHours,
  suggestedHours,
}: {
  planId: string;
  weekStart: string;
  weeklyHours: number;
  suggestedHours?: number;
}) {
  const [state, action, pending] = useActionState(closeWeekAction, {});
  if (state.changes)
    return (
      <div role="status" className="rounded-xl bg-success/15 p-3 text-sm text-success">
        <p className="font-semibold">Hafta kapatıldı.</p>
        {state.changes.length > 0 && (
          <ul className="mt-1 list-inside list-disc">
            {state.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        )}
      </div>
    );
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="planId" value={planId} />
      <input type="hidden" name="weekStart" value={weekStart} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium">
          Bu hafta nasıl geçti? <span className="font-normal text-muted-foreground">(isteğe bağlı)</span>
        </label>
        <textarea id="note" name="note" rows={2} maxLength={1000} className="rounded-xl border border-border bg-card p-3" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="hours" className="text-sm font-medium">
          Gelecek hafta kaç saat?
        </label>
        <input
          id="hours"
          name="newWeeklyHours"
          type="number"
          min={1}
          max={60}
          defaultValue={suggestedHours ?? weeklyHours}
          className="min-h-11 w-32 rounded-xl border border-border bg-card px-3"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full sm:w-fit">
        {pending ? "Kaydediliyor..." : "Haftayı kapat ve sonraki haftayı planla"}
      </Button>
    </form>
  );
}
