import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ProgressBar } from "@/components/plan/progress-bar";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getPlans } from "@/lib/plans";
import { TaskItem } from "@/components/plan/task-item";
import { getDayTasks } from "@/lib/tasks";
import { formatDay, todayIso } from "@/lib/dates";

export const metadata = { title: "Panel · CE-Route" };

export default async function PanelPage() {
  const user = await requireUser();
  const [plans, todayTasks] = await Promise.all([getPlans(user.id), getDayTasks(user.id)]);
  const open = todayTasks.filter((t) => t.status !== "tamam").length;
  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold">Merhaba, {user.name}</h1>
        <p className="text-muted-foreground">
          {formatDay(todayIso())} · {todayTasks.length === 0 ? "Bugün için görev yok." : open === 0 ? "Bugünün görevleri bitti, tebrikler!" : `Bugün ${open} görevin var.`}
        </p>
      </header>
      {todayTasks.length > 0 && (
        <section aria-labelledby="bugun" className="flex flex-col gap-3">
          <h2 id="bugun" className="text-lg font-bold">
            Bugün
          </h2>
          <ul className="flex flex-col gap-2">
            {todayTasks.map((t) => (
              <TaskItem key={t.id} task={{ ...t, topicTitle: t.planTopic?.topic.title ?? t.plan.branch.name }} />
            ))}
          </ul>
        </section>
      )}
      {plans.length === 0 ? (
        <Card className="flex flex-col items-start gap-4">
          <p className="text-muted-foreground">Henüz bir planın yok. Bir dal seçerek başla.</p>
          <ButtonLink href="/kesfet">Dalları keşfet</ButtonLink>
        </Card>
      ) : (
        <section aria-labelledby="planlar" className="flex flex-col gap-3">
          <h2 id="planlar" className="text-lg font-bold">
            Planların
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {plans.map((p) => {
              const active = p.topics.filter((t) => t.status !== "atlandi");
              const done = active.filter((t) => t.status === "bitti").length;
              return (
                <li key={p.id}>
                  <Link href={`/plan/${p.id}`} className="block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{p.branch.name}</h3>
                      <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                    </div>
                    <ProgressBar value={active.length ? done / active.length : 0} label={`${done} / ${active.length} konu`} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
