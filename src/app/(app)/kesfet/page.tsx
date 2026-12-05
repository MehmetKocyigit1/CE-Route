import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PopularityBadge } from "@/components/catalog/popularity-badge";
import { Badge } from "@/components/ui/badge";
import { getAreasWithBranches } from "@/lib/catalog";
import { lineStyle } from "@/lib/line";

export const metadata = { title: "Dalları keşfet · CE-Route" };

export default async function KesfetPage() {
  const areas = await getAreasWithBranches();
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Bir dal seç</h1>
        <p className="max-w-prose text-muted-foreground">
          Önce alanı, sonra o alanın içinden bir dalı seç. Konu listesi hazır olan dallar için seviye
          tespiti yapıp yol haritanı oluşturabilirsin.
        </p>
      </header>
      {areas.map((a) => (
        <section key={a.id} aria-labelledby={`alan-${a.id}`} className="flex flex-col gap-4" style={lineStyle(a.id)}>
          <div className="flex items-start gap-3">
            <span aria-hidden className="mt-1 size-6 shrink-0 rounded-full border-[6px] border-line bg-card" />
            <div>
              <h2 id={`alan-${a.id}`} className="text-2xl font-extrabold tracking-tight">
                {a.name} hattı
              </h2>
              <p className="max-w-prose text-muted-foreground">{a.description}</p>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {a.branches.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/kesfet/${b.id}`}
                  className="group flex h-full flex-col gap-3 rounded-xl border border-border border-t-4 border-t-line bg-card p-5 transition-colors duration-150 hover:bg-muted/50"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <PopularityBadge value={b.popularity} />
                    {b.isReady ? (
                      <Badge tone="primary">Yol haritası hazır</Badge>
                    ) : (
                      <Badge>Yakında</Badge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <h3 className="text-lg font-bold leading-snug">{b.name}</h3>
                    <p className="text-sm text-muted-foreground">{b.shortDescription}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-bold text-line">
                    İncele
                    <ChevronRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
