"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { improvePlanAction } from "@/app/(app)/plan/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const LABEL = { anthropic: "Claude", openai: "ChatGPT" } as const;
type Provider = keyof typeof LABEL;

export function ImprovePlanCard({
  planId,
  providers,
}: {
  planId: string;
  providers: Provider[];
}) {
  const [state, action, pending] = useActionState(improvePlanAction, {});

  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <Sparkles aria-hidden className="size-5 text-accent" /> YZ ile planı iyileştir
        </h2>
        <p className="text-sm text-muted-foreground">
          Kendi API anahtarınla yapay zekâ, dalın sabit konu listesi içinde kalarak sıranı düzenler ve en fazla 3 küçük görev
          ekler. Ön koşullara uymayan öneri uygulanmaz.
        </p>
      </div>
      {providers.length === 0 ? (
        <p className="text-sm">
          Önce{" "}
          <Link href="/ayarlar#yz-anahtar" className="font-semibold text-primary underline">
            Ayarlar
          </Link>
          &apos;dan bir Claude veya OpenAI anahtarı ekle.
        </p>
      ) : (
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="planId" value={planId} />
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-col gap-1.5 sm:w-48">
              <label htmlFor="yz-provider" className="text-sm font-medium">
                Yapay zekâ
              </label>
              <select
                id="yz-provider"
                name="provider"
                className="min-h-11 cursor-pointer rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-primary"
              >
                {providers.map((p) => (
                  <option key={p} value={p}>
                    {LABEL[p]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor="yz-note" className="text-sm font-medium">
                İsteğin (isteğe bağlı)
              </label>
              <input
                id="yz-note"
                name="note"
                maxLength={500}
                placeholder="ör. Önce pratik projeye geçmek istiyorum"
                className="min-h-11 rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-primary"
              />
            </div>
          </div>
          <div>
            <Button type="submit" disabled={pending}>
              <Sparkles aria-hidden className="size-4" /> {pending ? "Düşünüyor (biraz sürebilir)..." : "Planı iyileştir"}
            </Button>
          </div>
        </form>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.result && (
        <div role="status" className="flex flex-col gap-2 rounded-xl border border-success/40 bg-success/10 p-4 text-sm">
          <p className="font-semibold">Plan güncellendi ({LABEL[state.result.provider]}).</p>
          <p>{state.result.explanation}</p>
          <ul className="list-inside list-disc text-muted-foreground">
            {state.result.moved && <li>Konuların sırası değişti.</li>}
            {state.result.added.length > 0 && <li>Eklenen: {state.result.added.join(", ")}</li>}
            {state.result.removed.length > 0 && <li>Atlanan: {state.result.removed.join(", ")}</li>}
            {state.result.tasksAdded > 0 && <li>{state.result.tasksAdded} ek görev eklendi (YZ etiketli).</li>}
            {!state.result.moved && !state.result.added.length && !state.result.removed.length && (
              <li>Sıra zaten uygun bulundu.</li>
            )}
          </ul>
        </div>
      )}
    </Card>
  );
}
