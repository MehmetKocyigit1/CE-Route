"use client";

import { Archive, ArchiveRestore, RotateCcw, Save, SlidersHorizontal } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { setPlanArchivedAction, updatePlanSettingsAction } from "@/app/(app)/plan/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DAY_SHORT } from "@/lib/dates";
import { GOAL_LABEL, type Goal } from "@/lib/planner";

/** Plan sayfasının altındaki "Plan ayarları": hedef, haftalık saat, günler; sıfırla ve arşivle */
export function PlanSettings({
  planId,
  branchId,
  goal,
  weeklyHours,
  studyDays,
  dayOrder,
  archived,
}: {
  planId: string;
  branchId: string;
  goal: Goal;
  weeklyHours: number;
  studyDays: number[];
  dayOrder: number[];
  archived: boolean;
}) {
  const [state, action, pending] = useActionState(updatePlanSettingsAction, {});
  const [days, setDays] = useState<number[]>(studyDays);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [archiving, startArchive] = useTransition();

  return (
    <section aria-labelledby="plan-ayarlari" className="flex flex-col gap-3">
      <details className="group" open={archived || undefined}>
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-xl font-extrabold [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal aria-hidden className="size-5" />
          <span id="plan-ayarlari">Plan ayarları</span>
          <span className="text-sm font-medium text-muted-foreground group-open:hidden">(aç)</span>
        </summary>
        <div className="mt-3 flex flex-col gap-4">
          {!archived && (
            <Card>
              <form action={action} className="flex flex-col gap-5">
                <input type="hidden" name="planId" value={planId} />
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 font-bold">Hedef</legend>
                  {(Object.keys(GOAL_LABEL) as Goal[]).map((g) => (
                    <label key={g} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-[:checked]:border-primary">
                      <input type="radio" name="goal" value={g} defaultChecked={g === goal} className="mt-1 accent-[var(--primary)]" />
                      <span>
                        <span className="font-semibold">{GOAL_LABEL[g].title}</span>
                        <span className="block text-sm text-muted-foreground">{GOAL_LABEL[g].text}</span>
                      </span>
                    </label>
                  ))}
                  <p className="text-sm text-muted-foreground">
                    Hedef değişince konu listesi seviye tespitindeki cevaplarınla yeniden kurulur. Bitirdiğin ve başladığın konular kalır.
                  </p>
                </fieldset>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="ps-hours" className="font-bold">
                    Haftada kaç saat?
                  </label>
                  <input
                    id="ps-hours"
                    name="weeklyHours"
                    type="number"
                    min={1}
                    max={60}
                    defaultValue={weeklyHours}
                    className="min-h-11 w-32 rounded-xl border border-border bg-card px-3"
                  />
                </div>
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 font-bold">Çalışma günleri</legend>
                  <div className="grid grid-cols-7 gap-1.5">
                    {dayOrder.map((i) => {
                      const on = days.includes(i);
                      return (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setDays((s) => (on ? s.filter((x) => x !== i) : [...s, i]))}
                          className={`min-h-11 cursor-pointer rounded-xl border text-sm font-semibold transition-colors ${on ? "border-primary bg-primary text-on-primary" : "border-border bg-card hover:bg-muted"}`}
                        >
                          {DAY_SHORT[i]}
                        </button>
                      );
                    })}
                  </div>
                  {days.map((d) => (
                    <input key={d} type="hidden" name="studyDays" value={d} />
                  ))}
                  <p className="text-sm text-muted-foreground">Bu haftanın kalan görevleri yeni saat ve günlere göre yeniden dağıtılır.</p>
                </fieldset>
                {state.error && (
                  <p role="alert" className="text-sm text-destructive">
                    {state.error}
                  </p>
                )}
                {state.changes && (
                  <div role="status" className="rounded-xl bg-success/15 p-3 text-sm text-success">
                    {state.changes.length === 0 ? (
                      <p className="font-semibold">Değişiklik yok.</p>
                    ) : (
                      <ul className="list-inside list-disc">
                        {state.changes.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <div>
                  <Button type="submit" disabled={pending}>
                    <Save aria-hidden className="size-4" /> {pending ? "Kaydediliyor..." : "Kaydet"}
                  </Button>
                </div>
              </form>
            </Card>
          )}
          <Card className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <h3 className="font-bold">Planı sıfırla</h3>
              <p className="text-sm text-muted-foreground">
                Seviye tespitini baştan yaparsın; yeni plan oluşunca bu plan arşive kalkar, geçmişi silinmez.
              </p>
              <div>
                <ButtonLink href={`/seviye/${branchId}`} variant="secondary">
                  <RotateCcw aria-hidden className="size-4" /> Seviye tespitini yeniden yap
                </ButtonLink>
              </div>
            </div>
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <h3 className="font-bold">{archived ? "Arşivden çıkar" : "Arşive kaldır"}</h3>
              <p className="text-sm text-muted-foreground">
                {archived
                  ? "Plan yeniden aktif olur ve bu haftanın görevleri planlanır. Bu dalda başka aktif plan varsa o arşive kalkar."
                  : "Plan panelden kalkar, görevleri bugün listesinde görünmez. İstediğin zaman geri alabilirsin."}
              </p>
              <div className="flex flex-wrap gap-2">
                {archived ? (
                  <Button variant="secondary" disabled={archiving} onClick={() => startArchive(() => setPlanArchivedAction(planId, false))}>
                    <ArchiveRestore aria-hidden className="size-4" /> {archiving ? "Alınıyor..." : "Arşivden çıkar"}
                  </Button>
                ) : confirmArchive ? (
                  <>
                    <Button variant="danger" disabled={archiving} onClick={() => startArchive(() => setPlanArchivedAction(planId, true))}>
                      <Archive aria-hidden className="size-4" /> {archiving ? "Kaldırılıyor..." : "Evet, arşive kaldır"}
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirmArchive(false)}>
                      Vazgeç
                    </Button>
                  </>
                ) : (
                  <Button variant="secondary" onClick={() => setConfirmArchive(true)}>
                    <Archive aria-hidden className="size-4" /> Arşive kaldır
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </details>
    </section>
  );
}
