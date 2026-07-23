"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Landmark, ShieldAlert, Map, Search } from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Coyuntura", icon: Activity },
  { href: "/congreso", label: "Congreso", icon: Landmark },
  { href: "/entes-control", label: "Entes", icon: ShieldAlert },
  { href: "/mapa", label: "Mapa", icon: Map },
  { href: "/buscador", label: "Buscar", icon: Search },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-border bg-card md:hidden">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 text-[10px] font-medium",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
