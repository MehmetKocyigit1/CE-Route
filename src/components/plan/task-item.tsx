"use client";

import { CalendarClock, Check, Square, Timer, Trash2 } from "lucide-react";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { lineStyle } from "@/lib/line";
import { deleteTaskAction, postponeTaskAction, startTimerAction, stopTimerAction, toggleTaskAction } from "@/app/(app)/plan/actions";

export type TaskView = {
  id: string;
  title: string;
  topicTitle?: string | null;
  estimatedMinutes: number;
  status: "yapilacak" | "tamam" | "ertelendi";
  source: "plan" | "kullanici" | "yz";
  postponeCount: number;
  /** Sayaçla ölçülen gerçek süre (dk) */
  actualMinutes?: number | null;
  /** Sayaç çalışıyorsa başladığı an */
  timerStartedAt?: Date | string | null;
};

function useElapsed(startedMs: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedMs === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedMs]);
  return startedMs !== null ? Math.max(0, Math.floor((now - startedMs) / 1000)) : 0;
}

function clock(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function TaskItem({ task, showTopic = true, areaId }: { task: TaskView; showTopic?: boolean; areaId?: string }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useOptimistic(task.status === "tamam");
  const [running, setRunning] = useOptimistic(task.timerStartedAt ? new Date(task.timerStartedAt).getTime() : null);
  const elapsed = useElapsed(running);
  const overEstimate = running && elapsed >= task.estimatedMinutes * 60;

  return (
    <li
      style={areaId ? lineStyle(areaId) : undefined}
      className={`flex items-start gap-3 rounded-lg border border-border bg-card p-3 transition-opacity ${areaId ? "border-l-4 border-l-line" : ""} ${pending ? "opacity-70" : ""}`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={`${task.title}: ${done ? "tamamlandı" : "tamamlanmadı"}`}
        onClick={() =>
          start(async () => {
            setDone(!done);
            await toggleTaskAction(task.id, !done);
          })
        }
        className="-m-2 flex size-11 shrink-0 cursor-pointer items-center justify-center"
      >
        <span className={`flex size-6 items-center justify-center rounded-md border-2 transition-colors ${done ? "border-success bg-success text-white" : "border-muted-foreground/50"}`}>
          {done && <Check aria-hidden className="size-4" strokeWidth={3} />}
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
        <span className={`font-medium leading-snug ${done ? "text-muted-foreground line-through" : ""}`}>{task.title}</span>
        <span className="text-xs text-muted-foreground">
          {showTopic && task.topicTitle ? `${task.topicTitle} · ` : ""}
          {task.estimatedMinutes} dk
          {task.source !== "plan" ? (task.source === "yz" ? " · YZ ekledi" : " · senin görevin") : ""}
          {task.postponeCount > 0 ? ` · ${task.postponeCount} kez ertelendi` : ""}
          {task.actualMinutes ? ` · ${task.actualMinutes} dk sürdü` : ""}
        </span>
        {running && !done && (
          <span role="timer" aria-live="off" className={`mt-1 inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-sm font-bold ${overEstimate ? "bg-signal/25" : "bg-muted"}`}>
            <span aria-hidden className="size-2 animate-pulse rounded-full bg-success motion-reduce:animate-none" />
            {clock(elapsed)}
            {overEstimate && <span className="font-sans text-xs font-medium">tahmini süre doldu</span>}
          </span>
        )}
      </div>
      {!done &&
        (running ? (
          <button
            type="button"
            aria-label={`${task.title} için sayacı durdur`}
            title="Sayacı durdur"
            disabled={pending}
            onClick={() =>
              start(async () => {
                setRunning(null);
                await stopTimerAction(task.id);
              })
            }
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted text-foreground hover:bg-border"
          >
            <Square aria-hidden className="size-4 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            aria-label={`${task.title} için odak sayacını başlat`}
            title="Sayacı başlat"
            disabled={pending}
            onClick={() =>
              start(async () => {
                setRunning(Date.now());
                await startTimerAction(task.id);
              })
            }
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Timer aria-hidden className="size-5" />
          </button>
        ))}
      {!done && (
        <button
          type="button"
          aria-label={`${task.title} görevini sonraki çalışma gününe ertele`}
          title="Ertele"
          disabled={pending}
          onClick={() => start(() => postponeTaskAction(task.id))}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <CalendarClock aria-hidden className="size-5" />
        </button>
      )}
      {task.source !== "plan" && (
        <button
          type="button"
          aria-label={`${task.title} görevini sil`}
          title="Sil"
          disabled={pending}
          onClick={() => start(() => deleteTaskAction(task.id))}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 aria-hidden className="size-5" />
        </button>
      )}
    </li>
  );
}
