import { Bell, CircleDot } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Header({ title, description }: { title: string; description?: string }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/60 px-4 backdrop-blur md:px-6">
      <div>
        <h1 className="text-sm font-semibold md:text-base">{title}</h1>
        {description ? (
          <p className="hidden text-xs text-muted-foreground md:block">{description}</p>
        ) : null}
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <Badge variant="success" className="hidden sm:inline-flex">
          <CircleDot className="size-3 animate-pulse" />
          En vivo
        </Badge>
        <Button variant="ghost" size="icon" aria-label="Notificaciones">
          <Bell />
        </Button>
        <ThemeToggle />
        <Avatar>
          <AvatarFallback>DNL</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
