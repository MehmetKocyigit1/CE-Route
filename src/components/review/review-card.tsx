"use client";

import { Check, RotateCcw, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { answerReviewAction } from "@/app/(app)/plan/actions";
import { Button } from "@/components/ui/button";
import { InlineCode } from "@/components/ui/inline-code";
import { formatDay } from "@/lib/dates";
import { lineStyle } from "@/lib/line";
import type { ReviewResult, ReviewView } from "@/lib/reviews";

export function ReviewCard({ review, showBranch = true }: { review: ReviewView; showBranch?: boolean }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => review.questions.map(() => undefined));
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const complete = answers.every((a) => a !== undefined);

  const submit = () =>
    start(async () => {
      setError(null);
      const r = await answerReviewAction(review.id, answers as number[]);
      if (r.error) setError(r.error);
      else if (r.result) setResult(r.result);
    });

  return (
    <li style={lineStyle(review.areaId)} className="flex flex-col gap-4 rounded-xl border border-border border-l-4 border-l-line bg-card p-4">
      <div className="flex items-start gap-3">
        <RotateCcw aria-hidden className="mt-0.5 size-5 shrink-0 text-line" />
        <div className="flex min-w-0 flex-col">
          <h3 className="font-extrabold leading-snug">{review.topicTitle}</h3>
          <p className="text-xs text-muted-foreground">
            {showBranch ? `${review.branchName} · ` : ""}
            {review.reviewCount === 0 ? "İlk tekrar" : `${review.reviewCount + 1}. tekrar`} · yaklaşık 5 dk
          </p>
        </div>
      </div>
      {review.questions.map((q, qi) => {
        const d = result?.details[qi];
        return (
          <fieldset key={q.id} className="flex flex-col gap-2" disabled={!!result || pending}>
            <legend className="mb-2 text-sm font-semibold"><InlineCode text={q.question} /></legend>
            {q.options.map((o, oi) => {
              const chosen = answers[qi] === oi;
              const mark = d ? (oi === d.correctIndex ? "dogru" : chosen ? "yanlis" : null) : null;
              return (
                <label
                  key={oi}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm transition-colors ${
                    mark === "dogru"
                      ? "border-success bg-success/10"
                      : mark === "yanlis"
                        ? "border-destructive bg-destructive/10"
                        : chosen
                          ? "border-primary bg-muted"
                          : "border-border hover:bg-muted/60"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${review.id}-${q.id}`}
                    checked={chosen}
                    onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))}
                    className="size-4 accent-[var(--primary)]"
                  />
                  <span className="flex-1">
                    <InlineCode text={o} />
                  </span>
                  {mark === "dogru" && <Check aria-label="Doğru cevap" className="size-4 text-success" />}
                  {mark === "yanlis" && <X aria-label="Senin cevabın, yanlış" className="size-4 text-destructive" />}
                </label>
              );
            })}
            {d && !d.ok && d.explanation && <p className="text-sm text-muted-foreground">
                <InlineCode text={d.explanation} />
              </p>}
          </fieldset>
        );
      })}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {result ? (
        <div role="status" className="flex flex-col items-start gap-3">
          <p className="text-sm font-semibold">
            {result.correct}/{result.total} doğru.{" "}
            {result.retired
              ? "Bu konu artık kalıcı, bir daha sorulmayacak."
              : result.correct === result.total
                ? `Sonraki tekrar ${result.intervalDays} gün sonra (${formatDay(result.nextDue!)}).`
                : `Yarın yeniden soracağım (${formatDay(result.nextDue!)}).`}
          </p>
          <Button variant="secondary" onClick={() => router.refresh()}>
            Tamam
          </Button>
        </div>
      ) : (
        <Button className="self-start" disabled={!complete || pending} onClick={submit}>
          {pending ? "Kontrol ediliyor…" : "Kontrol et"}
        </Button>
      )}
    </li>
  );
}
