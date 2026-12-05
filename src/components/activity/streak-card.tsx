import { Flame, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { DAY_SHORT, formatDay, weekday } from "@/lib/dates";
import type { HeatCell, StreakResult } from "@/lib/streak";

const LEVEL_CLASS = ["bg-muted", "bg-success/30", "bg-success/55", "bg-success/80", "bg-success"] as const;

function cellLabel(c: HeatCell) {
  return `${formatDay(c.date)}: ${c.minutes ? `${c.minutes} dk çalışıldı` : "çalışılmadı"}`;
}

/** Panelin üstündeki seri kartı ve son haftaların çalışma takvimi (ısı haritası) */
export function StreakCard({ streak, heat }: { streak: StreakResult; heat: HeatCell[][] }) {
  const total = heat.flat().reduce((s, c) => s + c.minutes, 0);
  const daysWorked = heat.flat().filter((c) => c.minutes > 0).length;
  const message =
    streak.current === 0
      ? streak.activeDays === 0
        ? "İlk görevini tamamlayınca serin başlar."
        : "Bugün bir görev ya da tekrar yaparsan yeni bir seri başlar."
      : streak.activeToday
        ? "Bugünkü çalışma seriye eklendi."
        : `Bugün çalışırsan seri ${streak.current + 1} olur.`;

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex items-center gap-3">
          <span className={`flex size-12 items-center justify-center rounded-full ${streak.current > 0 ? "bg-signal/25" : "bg-muted"}`}>
            <Flame aria-hidden className={`size-6 ${streak.current > 0 ? "text-accent" : "text-muted-foreground"}`} />
          </span>
          <div>
            <p className="text-3xl font-extrabold leading-none">
              {streak.current} <span className="text-base font-bold">gün</span>
            </p>
            <p className="text-sm text-muted-foreground">çalışma serisi</p>
          </div>
        </div>
        <dl className="flex gap-6 text-sm">
          <div>
            <dt className="text-muted-foreground">En uzun</dt>
            <dd className="font-bold">{streak.longest} gün</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">İzin hakkı</dt>
            <dd className="flex items-center gap-1 font-bold">
              <ShieldCheck aria-hidden className="size-4" />
              {streak.freezeUsedThisWeek ? "Bu hafta kullanıldı" : "Duruyor"}
            </dd>
          </div>
        </dl>
      </div>
      <p className="text-sm">
        {message} <span className="text-muted-foreground">Haftada kaçırdığın ilk çalışma günü seriyi bozmaz.</span>
      </p>
      <figure className="flex flex-col gap-2">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <div aria-hidden className="grid shrink-0 grid-rows-7 gap-[3px] pr-1 text-[10px] leading-none text-muted-foreground">
            {(heat[0] ?? []).map((c, i) => (
              <span key={c.date} className="flex h-3 items-center">
                {i % 2 === 0 ? DAY_SHORT[weekday(c.date)] : ""}
              </span>
            ))}
          </div>
          <div role="img" aria-label={`Son ${heat.length} hafta: ${daysWorked} gün çalışıldı, toplam ${total} dakika`} className="grid grid-flow-col grid-rows-7 gap-[3px]">
            {heat.flat().map((c) => (
              <span
                key={c.date}
                title={c.future ? undefined : cellLabel(c)}
                className={`size-3 rounded-[3px] ${c.future ? "bg-transparent" : LEVEL_CLASS[c.level]}`}
              />
            ))}
          </div>
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Son {heat.length} hafta · {daysWorked} gün · {Math.round(total / 60)} saat
          </span>
          <span className="flex items-center gap-1" aria-hidden>
            Az {LEVEL_CLASS.map((c) => <span key={c} className={`size-3 rounded-[3px] ${c}`} />)} Çok
          </span>
        </figcaption>
      </figure>
    </Card>
  );
}
