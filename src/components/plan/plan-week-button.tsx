"use client";

import { CalendarPlus } from "lucide-react";
import { useTransition } from "react";
import { planWeekAction } from "@/app/(app)/plan/actions";
import { Button } from "@/components/ui/button";

export function PlanWeekButton({ planId, weekStart }: { planId: string; weekStart: string }) {
  const [pending, start] = useTransition();
  return (
    <Button type="button" disabled={pending} onClick={() => start(() => planWeekAction(planId, weekStart))}>
      <CalendarPlus aria-hidden className="size-4" /> {pending ? "Planlanıyor..." : "Bu haftayı planla"}
    </Button>
  );
}
