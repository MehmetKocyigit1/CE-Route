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
                ? `relative flex min-h-16 items-center gap-2 px-3 text-sm font-semibold transition-colors ${active ? "text-on-bar after:absolute after:inset-x-3 after:bottom-0 after:h-1 after:rounded-t after:bg-signal" : "text-on-bar/70 hover:text-on-bar"}`
                : `relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold ${active ? "text-foreground before:absolute before:inset-x-6 before:top-0 before:h-1 before:rounded-b before:bg-signal" : "text-muted-foreground"}`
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
