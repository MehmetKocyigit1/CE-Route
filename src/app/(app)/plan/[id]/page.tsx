import { CheckCircle2, Circle, CircleDashed, CircleDot, Clock } from "lucide-react";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/plan/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LEVEL_LABEL } from "@/content/catalog";
import { requireUser } from "@/lib/auth";
import { DAY_SHORT } from "@/lib/dates";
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
  searchParams: Promise<{ yeni?: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const { yeni } = await searchParams;
  const plan = await getPlan(user.id, id);
  if (!plan) notFound();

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
      <section aria-labelledby="konular" className="flex flex-col gap-3">
        <h2 id="konular" className="text-lg font-bold">
          Konular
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
