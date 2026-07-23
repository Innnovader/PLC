import Link from "next/link";
import { Landmark, Users } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { MockParliamentarian } from "@/lib/data/mock-data";

export function ParliamentarianCard({ p }: { p: MockParliamentarian }) {
  return (
    <Link href={`/congreso/${p.id}`}>
      <Card className="h-full transition-colors hover:border-primary/40">
        <CardContent className="flex gap-3 p-4">
          <Avatar className="size-12">
            <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
              {p.photo_initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-sm font-semibold">{p.full_name}</p>
              {p.is_dnl_leadership ? (
                <Badge variant="default" className="shrink-0">
                  DNL
                </Badge>
              ) : null}
            </div>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              {p.chamber === "senado" ? <Landmark className="size-3" /> : <Users className="size-3" />}
              {p.chamber === "senado" ? "Senado" : "Cámara"} · {p.department}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.commission}</p>
            <div className="mt-2 flex items-center gap-1.5">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full",
                    p.dnl_alignment_index >= 75 ? "bg-sentiment-positive" : "bg-impact-media"
                  )}
                  style={{ width: `${p.dnl_alignment_index}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-muted-foreground">
                {p.dnl_alignment_index}% alineación
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
