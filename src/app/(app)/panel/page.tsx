import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ProgressBar } from "@/components/plan/progress-bar";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getPlans } from "@/lib/plans";

export const metadata = { title: "Panel · CE-Route" };

export default async function PanelPage() {
  const user = await requireUser();
  const plans = await getPlans(user.id);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Merhaba, {user.name}</h1>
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
