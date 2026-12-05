import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-5 sm:p-6 ${className}`} {...props} />
  );
}
