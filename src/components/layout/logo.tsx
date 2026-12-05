import Link from "next/link";

/** Durak halkası + isim. `tone="bar"` koyu üst çubuk için. */
export function Logo({ href = "/", tone = "page" }: { href?: string; tone?: "page" | "bar" }) {
  return (
    <Link
      href={href}
      className={`flex min-h-11 items-center gap-2 text-xl font-extrabold tracking-tight ${tone === "bar" ? "text-on-bar" : "text-foreground"}`}
    >
      <span aria-hidden className="size-4 rounded-full border-[3.5px] border-signal" />
      CE-Route
    </Link>
  );
}
