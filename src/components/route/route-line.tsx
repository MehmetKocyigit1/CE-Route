import { Check } from "lucide-react";
import type { ReactNode } from "react";

export type StationState = "bitti" | "devam" | "bekliyor" | "atlandi";

export type Station = {
  id: string | number;
  title: ReactNode;
  state: StationState;
  /** Başlığın altındaki ek bilgi (rozetler vb.) */
  meta?: ReactNode;
};

const STATE_LABEL: Record<StationState, string> = {
  bitti: "geçildi",
  devam: "şu anki durak",
  bekliyor: "sırada",
  atlandi: "atlandı, biliyorsun",
};

/**
 * Yol haritasını dikey bir metro hattı olarak çizer. Renk, üstteki öğeden gelen `--line`
 * değişkenidir (bkz. lineStyle). Durumu renk dışında şekil ve yazıyla da anlatır.
 */
export function RouteLine({ stations }: { stations: Station[] }) {
  return (
    <ol className="flex flex-col">
      {stations.map((s, i) => {
        const first = i === 0;
        const last = i === stations.length - 1;
        return (
          <li key={s.id} className="relative grid grid-cols-[2rem_1fr] gap-3">
            <span aria-hidden className="relative flex justify-center">
              <span
                className={`absolute w-1.5 bg-line ${first ? "top-4" : "top-0"} ${last ? "h-4" : "bottom-0"}`}
              />
              <Marker state={s.state} />
            </span>
            <div className={`flex min-w-0 flex-col gap-1.5 ${last ? "" : "pb-5"}`}>
              <span className="sr-only">{STATE_LABEL[s.state]}: </span>
              <span
                className={`pt-1.5 leading-snug ${
                  s.state === "devam"
                    ? "text-lg font-extrabold"
                    : s.state === "bitti" || s.state === "atlandi"
                      ? "font-semibold text-muted-foreground"
                      : "font-semibold"
                }`}
              >
                {s.title}
              </span>
              {s.meta}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Marker({ state }: { state: StationState }) {
  if (state === "bitti")
    return (
      <span className="relative mt-1.5 flex size-6 items-center justify-center rounded-full bg-line text-card">
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
    );
  if (state === "devam")
    return <span className="station-now relative mt-0.5 size-8 rounded-full border-[6px] border-line bg-card" />;
  if (state === "atlandi")
    return <span className="relative mt-3 size-3 rounded-full border-2 border-dashed border-muted-foreground bg-card" />;
  return <span className="relative mt-1.5 size-6 rounded-full border-[5px] border-line bg-card" />;
}
