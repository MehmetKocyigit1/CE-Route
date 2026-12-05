import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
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
import { clockOf } from "@/lib/clock";
import { addDays, DAY_LONG, DAY_SHORT, formatDay, orderedDays, today as todayOf, weekday, weekStartOf } from "@/lib/dates";
import { PlanSettings } from "@/components/plan/plan-settings";
import { paceText, weeklyAdvice } from "@/lib/scheduler";
import { getPace, getReviews, getWeekTasks, weekSummary } from "@/lib/tasks";
import { getDueReviews, reviewStats } from "@/lib/reviews";
import { ReviewCard } from "@/components/review/review-card";
import { estimateWeeks, GOAL_LABEL } from "@/lib/planner";
import { getPlan } from "@/lib/plans";
import { lineStyle } from "@/lib/line";
import { RouteLine } from "@/components/route/route-line";

export const metadata = { title: "Planım · CE-Route" };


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

  const clock = clockOf(user);
  const today = todayOf(clock);
  const thisWeek = weekStartOf(today, clock.weekStartsOn);
  const week = hafta && /^\d{4}-\d{2}-\d{2}$/.test(hafta) ? weekStartOf(hafta, clock.weekStartsOn) : thisWeek;
  const archived = plan.status === "arsiv";
  const [weekTasks, summary, reviews, apiKeys, pace, dueReviews, rStats] = await Promise.all([
    getWeekTasks(user.id, plan.id, week),
    weekSummary(user.id, plan.id, week),
    getReviews(user.id, plan.id),
    listApiKeys(user.id),
    getPace(user.id, plan.id),
    getDueReviews(user.id, { planId: plan.id }),
    reviewStats(user.id, plan.id),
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

  // Şu anki durak: devam eden ilk konu, yoksa bekleyen ilk konu
  const current = plan.topics.find((t) => t.status === "devam") ?? plan.topics.find((t) => t.status === "bekliyor");

  return (
    <div className="flex flex-col gap-8" style={lineStyle(plan.branch.areaId)}>
      {yeni && (
        <p role="status" className="rounded-xl bg-success/15 px-4 py-3 text-sm font-medium text-success">
          Planın hazır. Bildiğin konular atlandı, kalanlar ön koşullara göre sıralandı.
        </p>
      )}
      {archived && (
        <p role="status" className="rounded-xl bg-muted px-4 py-3 text-sm font-medium">
          Bu plan arşivde. Görevleri panelde görünmez; aşağıdaki Plan ayarları bölümünden geri alabilirsin.
        </p>
      )}
      <header className="flex flex-col gap-2">
        <span aria-hidden className="h-1.5 w-14 rounded-full bg-line" />
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{plan.branch.name}</h1>
        {current && (
          <p className="text-muted-foreground">
            Şu anki durak: <span className="font-bold text-foreground">{current.topic.title}</span>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Badge tone="primary">{GOAL_LABEL[plan.goal].title}</Badge>
          <Badge>
            <Clock aria-hidden className="size-3.5" /> Haftada {plan.weeklyHours} saat
          </Badge>
          <Badge>{orderedDays(clock.weekStartsOn).filter((d) => plan.studyDays.includes(d)).map((d) => DAY_SHORT[d]).join(", ")}</Badge>
          <Badge>Tahmini {weeks} hafta</Badge>
        </div>
      </header>
      <Card>
        <ProgressBar tone="line" value={totalHours ? doneHours / totalHours : 0} label={`${doneHours} / ${totalHours} saat tamamlandı`} />
      </Card>
      <section aria-labelledby="hafta" className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="hafta" className="text-xl font-extrabold">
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
        <p className="text-sm text-muted-foreground">
          {pace.samples >= 3
            ? paceText(pace.pace)
            : `Görevde sayacı başlatırsan gerçek süren ölçülür; ${3 - pace.samples} görev daha ölçülünce yeni görevlerin süresi senin hızına göre ayarlanır.`}
        </p>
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
          <h2 id="kontrol" className="text-xl font-extrabold">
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
          <h2 id="gecmis" className="text-xl font-extrabold">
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

      {(dueReviews.length > 0 || rStats.upcoming > 0 || rStats.retired > 0) && (
        <section aria-labelledby="tekrar" className="flex flex-col gap-3">
          <h2 id="tekrar" className="text-xl font-extrabold">
            Tekrarlar
          </h2>
          <p className="text-sm text-muted-foreground">
            {dueReviews.length > 0 ? `${dueReviews.length} konu bugün tekrar bekliyor. ` : ""}
            {rStats.upcoming > 0 ? `${rStats.upcoming} konunun tekrarı ileride${rStats.nextDue ? ` (ilki ${formatDay(rStats.nextDue)})` : ""}. ` : ""}
            {rStats.retired > 0 ? `${rStats.retired} konu kalıcı oldu.` : ""}
          </p>
          {dueReviews.length > 0 && (
            <ul className="flex flex-col gap-3">
              {dueReviews.map((r) => (
                <ReviewCard key={r.id} review={r} showBranch={false} />
              ))}
            </ul>
          )}
        </section>
      )}

      <ImprovePlanCard planId={plan.id} providers={apiKeys.map((k) => k.provider)} />

      <PlanSettings
        planId={plan.id}
        branchId={plan.branchId}
        goal={plan.goal}
        weeklyHours={plan.weeklyHours}
        studyDays={plan.studyDays}
        dayOrder={orderedDays(clock.weekStartsOn)}
        archived={archived}
      />

      <section aria-labelledby="konular" className="flex flex-col gap-3">
        <h2 id="konular" className="text-xl font-extrabold">
          Yol haritası
        </h2>
        <Card>
          <RouteLine
            stations={plan.topics.map((pt) => ({
              id: pt.id,
              state: pt.status,
              title: pt.topic.title,
              meta: (
                <div className="flex flex-wrap gap-2">
                  <Badge>{LEVEL_LABEL[pt.topic.level]}</Badge>
                  {pt.status === "atlandi" ? <Badge>Biliyorsun, atlandı</Badge> : <Badge>{pt.plannedHours} sa</Badge>}
                </div>
              ),
            }))}
          />
        </Card>
      </section>
    </div>
  );
}
