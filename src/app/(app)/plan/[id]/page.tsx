import { CheckCircle2, ChevronLeft, ChevronRight, Circle, CircleDashed, CircleDot, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImprovePlanCard } from "@/components/plan/improve-plan-card";
import { AddTaskForm } from "@/components/plan/add-task-form";
import { PlanWeekButton } from "@/components/plan/plan-week-button";
import { TaskItem } from "@/components/plan/task-item";
import { WeekReviewForm } from "@/components/plan/week-review-form";
import { ProgressBar } from "@/components/plan/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LEVEL_LABEL } from "@/content/catalog";
import { listApiKeys } from "@/lib/api-keys";
import { requireUser } from "@/lib/auth";
import { addDays, DAY_LONG, DAY_SHORT, formatDay, todayIso, weekday, weekStartOf } from "@/lib/dates";
import { weeklyAdvice } from "@/lib/scheduler";
import { getReviews, getWeekTasks, weekSummary } from "@/lib/tasks";
import { estimateWeeks, GOAL_LABEL } from "@/lib/planner";
import { getPlan } from "@/lib/plans";

export const metadata = { title: "Planım · CE-Route" };

const STATUS = {
  bekliyor: { label: "Bekliyor", icon: Circle, tone: "neutral" },
  devam: { label: "Devam ediyor", icon: CircleDot, tone: "primary" },
  bitti: { label: "Bitti", icon: CheckCircle2, tone: "success" },
  atlandi: { label: "Biliyorsun", icon: CircleDashed, tone: "neutral" },
} as const;

export default async function PlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ yeni?: string; hafta?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { yeni, hafta } = await searchParams;
  const plan = await getPlan(user.id, id);
  if (!plan) notFound();

  const today = todayIso();
  const thisWeek = weekStartOf(today);
  const week = hafta && /^\d{4}-\d{2}-\d{2}$/.test(hafta) ? weekStartOf(hafta) : thisWeek;
  const [weekTasks, summary, reviews, apiKeys] = await Promise.all([
    getWeekTasks(user.id, plan.id, week),
    weekSummary(user.id, plan.id, week),
    getReviews(user.id, plan.id),
    listApiKeys(user.id),
  ]);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const advice = weeklyAdvice(summary.done, summary.total, plan.weeklyHours);
  const review = reviews.find((r) => r.weekStart === week);

  const active = plan.topics.filter((t) => t.status !== "atlandi");
  const doneHours = active.filter((t) => t.status === "bitti").reduce((s, t) => s + t.plannedHours, 0);
  const totalHours = active.reduce((s, t) => s + t.plannedHours, 0);
  const weeks = estimateWeeks(
    plan.topics,
    plan.weeklyHours,
  );

  return (
    <div className="flex flex-col gap-6">
      {yeni && (
        <p role="status" className="rounded-2xl bg-success/15 px-4 py-3 text-sm font-medium text-success">
          Planın hazır. Bildiğin konular atlandı, kalanlar ön koşullara göre sıralandı.
        </p>
      )}
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-primary">Yol haritası</p>
        <h1 className="text-2xl font-bold">{plan.branch.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">{GOAL_LABEL[plan.goal].title}</Badge>
          <Badge>
            <Clock aria-hidden className="size-3.5" /> Haftada {plan.weeklyHours} saat
          </Badge>
          <Badge>{plan.studyDays.map((d) => DAY_SHORT[d]).join(", ")}</Badge>
          <Badge>Tahmini {weeks} hafta</Badge>
        </div>
      </header>
      <Card>
        <ProgressBar value={totalHours ? doneHours / totalHours : 0} label={`${doneHours} / ${totalHours} saat tamamlandı`} />
      </Card>
      <section aria-labelledby="hafta" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="hafta" className="text-lg font-bold">
            {week === thisWeek ? "Bu hafta" : `${formatDay(week)} haftası`}
          </h2>
          <nav aria-label="Hafta seçimi" className="flex items-center gap-1">
            <Link href={`/plan/${plan.id}?hafta=${addDays(week, -7)}`} aria-label="Önceki hafta" className="flex size-11 items-center justify-center rounded-xl hover:bg-muted">
              <ChevronLeft aria-hidden className="size-5" />
            </Link>
            {week !== thisWeek && (
              <Link href={`/plan/${plan.id}`} className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium hover:bg-muted">
                Bugün
              </Link>
            )}
            <Link href={`/plan/${plan.id}?hafta=${addDays(week, 7)}`} aria-label="Sonraki hafta" className="flex size-11 items-center justify-center rounded-xl hover:bg-muted">
              <ChevronRight aria-hidden className="size-5" />
            </Link>
          </nav>
        </div>
        {summary.total > 0 && (
          <Card>
            <ProgressBar
              value={summary.done / summary.total}
              label={`${summary.done} / ${summary.total} görev · ${summary.minutesDone} / ${summary.minutesPlanned} dk`}
            />
          </Card>
        )}
        {weekTasks.length === 0 ? (
          <Card className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground">Bu hafta için görev yok.</p>
            {week >= thisWeek && <PlanWeekButton planId={plan.id} weekStart={week} />}
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {days.map((d) => {
              const dayTasks = weekTasks.filter((t) => t.dueDate === d);
              if (!dayTasks.length) return null;
              return (
                <div key={d} className="flex flex-col gap-2">
                  <h3 className={`text-sm font-semibold ${d === today ? "text-primary" : "text-muted-foreground"}`}>
                    {DAY_LONG[weekday(d)]}, {formatDay(d)} {d === today && "· Bugün"}
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {dayTasks.map((t) => (
                      <TaskItem
                        key={t.id}
                        task={{ ...t, topicTitle: t.planTopic?.topic.title }}
                      />
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
        {week >= thisWeek && <AddTaskForm planId={plan.id} defaultDate={week === thisWeek ? today : week} />}
      </section>

      {week <= thisWeek && summary.total > 0 && (
        <section aria-labelledby="kontrol" className="flex flex-col gap-3">
          <h2 id="kontrol" className="text-lg font-bold">
            Haftalık kontrol
          </h2>
          <Card className="flex flex-col gap-4">
            <dl className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Biten</dt>
                <dd className="text-xl font-bold">{summary.done}</dd>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Kalan</dt>
                <dd className="text-xl font-bold">{summary.total - summary.done}</dd>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Ertelenen</dt>
                <dd className="text-xl font-bold">{summary.postponed}</dd>
              </div>
            </dl>
            <p className="text-sm">{advice.text}</p>
            {review ? (
              <p className="text-sm text-muted-foreground">
                Bu hafta kapatıldı{review.adjustment ? `: ${review.adjustment}` : "."}
              </p>
            ) : (
              <WeekReviewForm planId={plan.id} weekStart={week} weeklyHours={plan.weeklyHours} suggestedHours={advice.suggestedHours} />
            )}
          </Card>
        </section>
      )}

      {reviews.length > 0 && (
        <section aria-labelledby="gecmis" className="flex flex-col gap-3">
          <h2 id="gecmis" className="text-lg font-bold">
            Geçmiş haftalar
          </h2>
          <ul className="flex flex-col gap-2">
            {reviews.map((r) => (
              <li key={r.id}>
                <Card className="flex flex-col gap-1 !p-4">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="font-semibold">{formatDay(r.weekStart)} haftası</span>
                    <span>
                      {r.tasksDone}/{r.tasksTotal} görev · {r.minutesDone} dk
                    </span>
                  </div>
                  {r.note && <p className="text-sm text-muted-foreground">“{r.note}”</p>}
                  {r.adjustment && <p className="text-xs text-muted-foreground">{r.adjustment}</p>}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ImprovePlanCard planId={plan.id} providers={apiKeys.map((k) => k.provider)} />

      <section aria-labelledby="konular" className="flex flex-col gap-3">
        <h2 id="konular" className="text-lg font-bold">
          Yol haritası
        </h2>
        <ol className="flex flex-col gap-2">
          {plan.topics.map((pt, i) => {
            const s = STATUS[pt.status];
            const Icon = s.icon;
            return (
              <li key={pt.id}>
                <Card className={`flex items-start gap-3 ${pt.status === "atlandi" ? "opacity-70" : ""}`}>
                  <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${pt.status === "bitti" ? "text-success" : pt.status === "devam" ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="flex flex-1 flex-col gap-1">
                    <h3 className="font-semibold">
                      <span className="mr-1.5 text-sm font-normal text-muted-foreground">{i + 1}.</span>
                      {pt.topic.title}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={s.tone}>{s.label}</Badge>
                      <Badge>{LEVEL_LABEL[pt.topic.level]}</Badge>
                      {pt.status !== "atlandi" && <Badge>{pt.plannedHours} sa</Badge>}
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
