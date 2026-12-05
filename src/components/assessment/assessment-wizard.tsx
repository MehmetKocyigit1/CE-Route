"use client";

import { InlineCode } from "@/components/ui/inline-code";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { submitAssessment } from "@/app/(app)/seviye/[dal]/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LEVEL_LABEL } from "@/content/catalog";
import { GOALS } from "@/lib/constants";
import { DAY_SHORT } from "@/lib/dates";
import { GOAL_LABEL, SELF_LEVEL_LABEL, type Goal, type Level, type SelfLevel } from "@/lib/planner";

export type WizardTopic = {
  id: string;
  title: string;
  description: string;
  level: Level;
  questions: { id: number; question: string; options: string[] }[];
};

const STEPS = ["Hedef", "Öz değerlendirme", "Kontrol soruları", "Özet"];
const SELF_LEVELS: SelfLevel[] = [0, 1, 2, 3];

export function AssessmentWizard({ branchId, topics }: { branchId: string; topics: WizardTopic[] }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>("is-hazir");
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [studyDays, setStudyDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [selfLevels, setSelfLevels] = useState<Record<string, SelfLevel>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const quizTopics = useMemo(
    () => topics.filter((t) => (selfLevels[t.id] ?? 0) >= 2 && t.questions.length > 0),
    [topics, selfLevels],
  );
  const unanswered = quizTopics.flatMap((t) => t.questions).filter((q) => answers[q.id] === undefined).length;
  const ratedCount = topics.filter((t) => selfLevels[t.id] !== undefined).length;

  function next() {
    setError(undefined);
    if (step === 0 && studyDays.length === 0) return setError("En az bir çalışma günü seç.");
    if (step === 1 && ratedCount < topics.length)
      return setError(`${topics.length - ratedCount} konu daha değerlendirilmedi.`);
    if (step === 2 && unanswered > 0) return setError(`${unanswered} soru cevapsız.`);
    // Kontrol sorusu yoksa o adımı atla
    setStep((s) => (s === 1 && quizTopics.length === 0 ? 3 : s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setError(undefined);
    setStep((s) => (s === 3 && quizTopics.length === 0 ? 1 : s - 1));
  }

  function submit() {
    setError(undefined);
    startTransition(async () => {
      const res = await submitAssessment({ branchId, goal, weeklyHours, studyDays, selfLevels, answers });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <ol className="grid grid-cols-4 gap-2" aria-label="Adımlar">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className="flex flex-col gap-1.5">
            <span className={`h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />
            <span className={`hidden text-xs sm:block ${i === step ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground sm:hidden">
        Adım {step + 1}/4: {STEPS[step]}
      </p>

      {step === 0 && (
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-xl font-extrabold">Hedefin ne?</legend>
            {GOALS.map((g) => (
              <label
                key={g}
                className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-colors ${goal === g ? "border-primary" : "border-border hover:border-primary/50"}`}
              >
                <input type="radio" name="goal" value={g} checked={goal === g} onChange={() => setGoal(g)} className="mt-1 size-4 accent-[var(--primary)]" />
                <span>
                  <span className="block font-semibold">{GOAL_LABEL[g].title}</span>
                  <span className="block text-sm text-muted-foreground">{GOAL_LABEL[g].text}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="flex flex-col gap-2">
            <label htmlFor="hours" className="text-lg font-bold">
              Haftada kaç saat ayırabilirsin?
            </label>
            <div className="flex items-center gap-4">
              <input
                id="hours"
                type="range"
                min={1}
                max={30}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="h-11 flex-1 accent-[var(--primary)]"
              />
              <output htmlFor="hours" className="w-20 text-right text-lg font-semibold">
                {weeklyHours} saat
              </output>
            </div>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-xl font-extrabold">Hangi günler çalışacaksın?</legend>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_SHORT.map((d, i) => {
                const on = studyDays.includes(i);
                return (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setStudyDays((s) => (on ? s.filter((x) => x !== i) : [...s, i]))}
                    className={`min-h-11 rounded-xl border text-sm font-semibold transition-colors ${on ? "border-primary bg-primary text-on-primary" : "border-border bg-card hover:bg-muted"}`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-xl font-extrabold">Bu konuları ne kadar biliyorsun?</h2>
            <p className="text-sm text-muted-foreground">
              Dürüst ol; &quot;rahatım&quot; dediğin konularda kısa bir kontrol sorusu soracağız. ({ratedCount}/{topics.length})
            </p>
          </div>
          {topics.map((t) => (
            <Card key={t.id} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold">{t.title}</h3>
                <Badge>{LEVEL_LABEL[t.level]}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{t.description}</p>
              <fieldset>
                <legend className="sr-only">{t.title} için seviyen</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SELF_LEVELS.map((lv) => {
                    const on = selfLevels[t.id] === lv;
                    return (
                      <label
                        key={lv}
                        className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${on ? "border-primary bg-primary text-on-primary" : "border-border hover:bg-muted"}`}
                      >
                        <input
                          type="radio"
                          name={`lv-${t.id}`}
                          className="sr-only"
                          checked={on}
                          onChange={() => setSelfLevels((s) => ({ ...s, [t.id]: lv }))}
                        />
                        {SELF_LEVEL_LABEL[lv]}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </Card>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-xl font-extrabold">Kısa kontrol</h2>
            <p className="text-sm text-muted-foreground">
              Rahat olduğunu söylediğin konulardan birkaç soru. Doğru cevaplarsan o konuyu plandan çıkarırız.
            </p>
          </div>
          {quizTopics.map((t) => (
            <Card key={t.id} className="flex flex-col gap-4">
              <p className="text-sm font-semibold text-primary">{t.title}</p>
              {t.questions.map((q) => (
                <fieldset key={q.id} className="flex flex-col gap-2">
                  <legend className="mb-1 font-medium">
                    <InlineCode text={q.question} />
                  </legend>
                  {q.options.map((o, i) => {
                    const on = answers[q.id] === i;
                    return (
                      <label
                        key={i}
                        className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm transition-colors ${on ? "border-primary bg-primary/10" : "border-border hover:bg-muted"}`}
                      >
                        <input
                          type="radio"
                          name={`q-${q.id}`}
                          checked={on}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                          className="size-4 accent-[var(--primary)]"
                        />
                        <span>
                          <InlineCode text={o} />
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              ))}
            </Card>
          ))}
        </div>
      )}

      {step === 3 && (
        <Card className="flex flex-col gap-3">
          <h2 className="text-xl font-extrabold">Hazır</h2>
          <ul className="flex flex-col gap-1 text-sm">
            <li>
              <span className="font-medium">Hedef:</span> {GOAL_LABEL[goal].title}
            </li>
            <li>
              <span className="font-medium">Haftalık süre:</span> {weeklyHours} saat,{" "}
              {[...studyDays].sort().map((d) => DAY_SHORT[d]).join(", ")}
            </li>
            <li>
              <span className="font-medium">Rahat olduğun konu:</span>{" "}
              {topics.filter((t) => (selfLevels[t.id] ?? 0) >= 2).length} / {topics.length}
            </li>
          </ul>
          <p className="text-sm text-muted-foreground">
            Planını oluşturduğumuzda konular ön koşullara göre sıralanır, bildiğin konular atlanır.
          </p>
        </Card>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="sticky bottom-16 z-10 flex gap-3 rounded-xl border border-border bg-card/95 p-3 backdrop-blur md:bottom-4">
        {step > 0 && (
          <Button type="button" variant="secondary" onClick={back} disabled={pending}>
            <ArrowLeft aria-hidden className="size-4" /> Geri
          </Button>
        )}
        {step < 3 ? (
          <Button type="button" onClick={next} className="flex-1 sm:flex-none sm:ml-auto">
            Devam <ArrowRight aria-hidden className="size-4" />
          </Button>
        ) : (
          <Button type="button" onClick={submit} disabled={pending} className="flex-1 sm:flex-none sm:ml-auto">
            <Check aria-hidden className="size-4" /> {pending ? "Plan oluşturuluyor..." : "Planımı oluştur"}
          </Button>
        )}
      </div>
    </div>
  );
}
