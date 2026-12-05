import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { MiniRoute } from "@/components/route/mini-route";
import { lineStyle } from "@/lib/line";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getPlans } from "@/lib/plans";
import { TaskItem } from "@/components/plan/task-item";
import { getDayTasks } from "@/lib/tasks";
import { clockOf } from "@/lib/clock";
import { formatDay, today } from "@/lib/dates";
import { StreakCard } from "@/components/activity/streak-card";
import { ReviewCard } from "@/components/review/review-card";
import { getActivity } from "@/lib/activity";
import { getDueReviews } from "@/lib/reviews";

export const metadata = { title: "Panel · CE-Route" };

const dateFmt = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" });

export default async function PanelPage() {
  const user = await requireUser();
  const [plans, archived, todayTasks, reviews, activity] = await Promise.all([
    getPlans(user.id),
    getPlans(user.id, "arsiv"),
    getDayTasks(user.id),
    getDueReviews(user.id),
    getActivity(user.id),
  ]);
  const open = todayTasks.filter((t) => t.status !== "tamam").length;
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Merhaba, {user.name}</h1>
        <p className="mt-1 text-muted-foreground">
          {formatDay(today(clockOf(user)))} · {todayTasks.length === 0 ? "Bugün için görev yok." : open === 0 ? "Bugünün görevleri bitti, tebrikler!" : `Bugün ${open} görevin var.`}
          {reviews.length > 0 && ` ${reviews.length} konu tekrar bekliyor.`}
        </p>
      </header>
      {plans.length > 0 && <StreakCard streak={activity.streak} heat={activity.heat} />}
      {todayTasks.length > 0 && (
        <section aria-labelledby="bugun" className="flex flex-col gap-3">
          <h2 id="bugun" className="text-xl font-extrabold">
            Bugün
          </h2>
          <ul className="flex flex-col gap-2">
            {todayTasks.map((t) => (
              <TaskItem key={t.id} areaId={t.plan.branch.areaId} task={{ ...t, topicTitle: t.planTopic?.topic.title ?? t.plan.branch.name }} />
            ))}
          </ul>
        </section>
      )}
      {reviews.length > 0 && (
        <section aria-labelledby="tekrar" className="flex flex-col gap-3">
          <div>
            <h2 id="tekrar" className="text-xl font-extrabold">
              Tekrar zamanı
            </h2>
            <p className="text-sm text-muted-foreground">Bitirdiğin konular unutulmasın diye 1, 3, 7, 21 ve 60 gün sonra kısa sorular gelir.</p>
          </div>
          <ul className="flex flex-col gap-3">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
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
          <h2 id="planlar" className="text-xl font-extrabold">
            Planların
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {plans.map((p) => {
              const active = p.topics.filter((t) => t.status !== "atlandi");
              const done = active.filter((t) => t.status === "bitti").length;
              const current = active.find((t) => t.status === "devam") ?? active.find((t) => t.status === "bekliyor");
              return (
                <li key={p.id} style={lineStyle(p.branch.areaId)}>
                  <Link
                    href={`/plan/${p.id}`}
                    className="flex h-full flex-col gap-4 rounded-xl border-l-8 border-line bg-card p-5 shadow-[0_1px_0_var(--border)] transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-extrabold leading-snug">{p.branch.name}</h3>
                      <span className="shrink-0 font-extrabold text-line">
                        {done} / {active.length}
                      </span>
                    </div>
                    <MiniRoute states={p.topics.map((t) => t.status)} label={`${active.length} konunun ${done} tanesi bitti`} />
                    <p className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                      <span className="truncate">
                        {current ? (
                          <>
                            Sıradaki durak: <span className="font-semibold text-foreground">{current.topic.title}</span>
                          </>
                        ) : (
                          "Hattın sonuna geldin."
                        )}
                      </span>
                      <ChevronRight aria-hidden className="size-4 shrink-0" />
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {archived.length > 0 && (
        <section aria-labelledby="arsiv" className="flex flex-col gap-3">
          <h2 id="arsiv" className="text-lg font-extrabold text-muted-foreground">
            Arşivdeki planlar
          </h2>
          <ul className="flex flex-col gap-1">
            {archived.map((p) => (
              <li key={p.id}>
                <Link href={`/plan/${p.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 text-sm hover:bg-muted">
                  <span className="font-semibold">{p.branch.name}</span>
                  <span className="text-muted-foreground">{dateFmt.format(p.createdAt)} oluşturuldu</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
