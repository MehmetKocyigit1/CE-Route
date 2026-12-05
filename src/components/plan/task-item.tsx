"use client";

import { CalendarClock, Check, Trash2 } from "lucide-react";
import { useOptimistic, useTransition } from "react";
import { lineStyle } from "@/lib/line";
import { deleteTaskAction, postponeTaskAction, toggleTaskAction } from "@/app/(app)/plan/actions";

export type TaskView = {
  id: string;
  title: string;
  topicTitle?: string | null;
  estimatedMinutes: number;
  status: "yapilacak" | "tamam" | "ertelendi";
  source: "plan" | "kullanici" | "yz";
  postponeCount: number;
};

export function TaskItem({ task, showTopic = true, areaId }: { task: TaskView; showTopic?: boolean; areaId?: string }) {
  const [pending, start] = useTransition();
  const [done, setDone] = useOptimistic(task.status === "tamam");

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
        </span>
      </div>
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
