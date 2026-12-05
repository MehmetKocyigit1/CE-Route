"use client";

import { Compass, LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const navItems = [
  { href: "/panel", label: "Panel", icon: LayoutDashboard },
  { href: "/kesfet", label: "Keşfet", icon: Compass },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings },
];

/** Masaüstünde üst menü, telefonda alttaki sabit çubuk */
export function AppNav({ variant }: { variant: "top" | "bottom" }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Ana menü" className={variant === "top" ? "hidden gap-1 md:flex" : "flex"}>
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={
              variant === "top"
                ? `flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors ${active ? "bg-muted text-primary" : "hover:bg-muted"}`
                : `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium ${active ? "text-primary" : "text-muted-foreground"}`
            }
          >
            <Icon aria-hidden className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
