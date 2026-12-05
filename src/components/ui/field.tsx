import type { ComponentProps } from "react";

export function Field({
  label,
  error,
  hint,
  id,
  ...props
}: ComponentProps<"input"> & { label: string; error?: string; hint?: string; id: string }) {
  const describedBy = error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="min-h-11 rounded-xl border border-border bg-card px-3 text-base outline-none focus:border-primary aria-invalid:border-destructive"
        {...props}
      />
      {error ? (
        <p id={`${id}-hata`} className="text-sm text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-ipucu`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
