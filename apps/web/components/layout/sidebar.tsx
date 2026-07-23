"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Landmark,
  ShieldAlert,
  Map,
  Search,
  Radio,
} from "lucide-react";

import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Coyuntura Nacional", icon: Activity },
  { href: "/congreso", label: "Bancada Liberal", icon: Landmark },
  { href: "/entes-control", label: "Entes de Control", icon: ShieldAlert },
  { href: "/mapa", label: "Mapa Territorial", icon: Map },
  { href: "/buscador", label: "Buscador RAG", icon: Search },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Radio className="size-4" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold">Radar Liberal</p>
          <p className="text-[10px] text-muted-foreground">DNL · 2026-2030</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-3 text-[11px] text-muted-foreground">
        Dirección Nacional Liberal
        <br />
        Inteligencia Política · Datos de demostración
      </div>
    </aside>
  );
}
