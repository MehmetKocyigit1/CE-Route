import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { PopularityBadge } from "@/components/catalog/popularity-badge";
import { Badge } from "@/components/ui/badge";
import { getAreasWithBranches } from "@/lib/catalog";

export const metadata = { title: "Dalları keşfet · CE-Route" };

export default async function KesfetPage() {
  const areas = await getAreasWithBranches();
  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold sm:text-3xl">Bir dal seç</h1>
        <p className="max-w-prose text-muted-foreground">
          Önce alanı, sonra o alanın içinden bir dalı seç. Konu listesi hazır olan dallar için seviye
          tespiti yapıp yol haritanı oluşturabilirsin.
        </p>
      </header>
      {areas.map((a) => (
        <section key={a.id} aria-labelledby={`alan-${a.id}`} className="flex flex-col gap-4">
          <div>
            <h2 id={`alan-${a.id}`} className="text-xl font-bold">
              {a.name}
            </h2>
            <p className="text-sm text-muted-foreground">{a.description}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {a.branches.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/kesfet/${b.id}`}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5 transition-colors duration-150 hover:border-primary"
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
                    <h3 className="font-semibold leading-snug">{b.name}</h3>
                    <p className="text-sm text-muted-foreground">{b.shortDescription}</p>
                  </div>
                  <span className="flex items-center gap-1 text-sm font-semibold text-primary">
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
