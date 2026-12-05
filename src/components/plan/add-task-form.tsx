"use client";

import { Plus } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import { addTaskAction } from "@/app/(app)/plan/actions";
import { Button } from "@/components/ui/button";

export function AddTaskForm({ planId, defaultDate }: { planId: string; defaultDate: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(addTaskAction, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);

  if (!open)
    return (
      <Button type="button" variant="secondary" onClick={() => setOpen(true)} className="w-full sm:w-fit">
        <Plus aria-hidden className="size-4" /> Görev ekle
      </Button>
    );

  return (
    <form ref={ref} action={action} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <input type="hidden" name="planId" value={planId} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="new-title" className="text-sm font-medium">
          Görev
        </label>
        <input id="new-title" name="title" required maxLength={200} className="min-h-11 rounded-xl border border-border bg-card px-3" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-date" className="text-sm font-medium">
            Gün
          </label>
          <input id="new-date" name="dueDate" type="date" defaultValue={defaultDate} required className="min-h-11 rounded-xl border border-border bg-card px-3" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="new-min" className="text-sm font-medium">
            Süre (dk)
          </label>
          <input id="new-min" name="estimatedMinutes" type="number" min={5} max={600} step={5} defaultValue={30} required className="min-h-11 rounded-xl border border-border bg-card px-3" />
        </div>
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Ekleniyor..." : "Ekle"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Kapat
        </Button>
      </div>
    </form>
  );
}
