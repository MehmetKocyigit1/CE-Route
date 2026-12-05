import { ArrowLeft, BookOpen, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PopularityBadge } from "@/components/catalog/popularity-badge";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LEVEL_LABEL } from "@/content/catalog";
import { getBranchWithTopics } from "@/lib/catalog";
import { LEVELS } from "@/lib/constants";
import { lineStyle } from "@/lib/line";

export default async function DalPage({ params }: { params: Promise<{ dal: string }> }) {
  const { dal } = await params;
  const branch = await getBranchWithTopics(dal);
  if (!branch) notFound();

  const titleById = new Map(branch.topics.map((t) => [t.id, t.title]));
  const totalHours = branch.topics.filter((t) => !t.isOptional).reduce((s, t) => s + t.estimatedHours, 0);

  return (
    <div className="flex flex-col gap-8" style={lineStyle(branch.areaId)}>
      <Link href="/kesfet" className="flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden className="size-4" /> Tüm dallar
      </Link>
      <header className="flex flex-col gap-3">
        <p className="flex items-center gap-2 text-sm font-bold text-line">
          <span aria-hidden className="size-4 rounded-full border-4 border-line" />
          {branch.area.name} hattı
        </p>
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{branch.name}</h1>
        <p className="max-w-prose text-muted-foreground">{branch.shortDescription}</p>
        <div className="flex flex-wrap items-center gap-2">
          <PopularityBadge value={branch.popularity} />
          {branch.isReady && (
            <>
              <Badge>
                <BookOpen aria-hidden className="size-3.5" /> {branch.topics.length} konu
              </Badge>
              <Badge>
                <Clock aria-hidden className="size-3.5" /> yaklaşık {totalHours} saat
              </Badge>
            </>
          )}
        </div>
        {branch.isReady ? (
          <ButtonLink href={`/seviye/${branch.id}`} className="mt-2 w-full sm:w-fit">
            Bu dalı seç ve seviyemi belirle
          </ButtonLink>
        ) : (
          <Card className="mt-2">
            <p className="text-muted-foreground">
              Bu dalın konu listesi henüz hazırlanıyor. Hazır olunca buradan plan oluşturabileceksin.
            </p>
          </Card>
        )}
      </header>

      {LEVELS.map((level) => {
        const topics = branch.topics.filter((t) => t.level === level);
        if (!topics.length) return null;
        return (
          <section key={level} aria-labelledby={`seviye-${level}`} className="flex flex-col gap-3">
            <h2 id={`seviye-${level}`} className="text-xl font-extrabold">
              {LEVEL_LABEL[level]}
            </h2>
            <ol className="flex flex-col gap-3">
              {topics.map((t) => (
                <li key={t.id}>
                  <Card className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold">{t.title}</h3>
                      <div className="flex gap-2">
                        {t.isOptional && <Badge>İsteğe bağlı</Badge>}
                        <Badge>
                          <Clock aria-hidden className="size-3.5" /> {t.estimatedHours} sa
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{t.description}</p>
                    {t.prerequisites.length > 0 && (
                      <p className="text-sm">
                        <span className="font-medium">Önce: </span>
                        <span className="text-muted-foreground">
                          {t.prerequisites.map((p) => titleById.get(p.prerequisiteId)).join(", ")}
                        </span>
                      </p>
                    )}
                    {t.resources.length > 0 && (
                      <ul className="flex flex-wrap gap-x-4 gap-y-1">
                        {t.resources.map((r) => (
                          <li key={r.id}>
                            <a
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-8 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
                            >
                              {r.title}
                              <ExternalLink aria-hidden className="size-3.5" />
                              <span className="sr-only">(yeni sekmede açılır)</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
