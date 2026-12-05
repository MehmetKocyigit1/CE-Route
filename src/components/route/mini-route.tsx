import type { StationState } from "./route-line";

/** Panel kartı için yatay, küçük hat: her nokta bir konu. Renk `--line` değişkeninden. */
export function MiniRoute({ states, label }: { states: StationState[]; label: string }) {
  const shown = states.filter((s) => s !== "atlandi");
  return (
    <div role="img" aria-label={label} className="relative flex h-6 items-center justify-between">
      <span aria-hidden className="absolute inset-x-1 h-1.5 rounded-full bg-line" />
      {shown.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className={`relative rounded-full ${
            s === "bitti"
              ? "size-3 bg-line ring-2 ring-card"
              : s === "devam"
                ? "size-5 border-[4px] border-line bg-card"
                : "size-3 border-[3px] border-line bg-card"
          }`}
        />
      ))}
    </div>
  );
}
