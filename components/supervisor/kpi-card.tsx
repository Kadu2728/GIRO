import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function KpiCard({
  label,
  value,
  hint,
  Icon,
  tom = "neutro",
}: {
  label: string;
  value: string | number;
  hint?: string;
  Icon: LucideIcon;
  tom?: "neutro" | "brand" | "risco" | "ruptura";
}) {
  const cor = {
    neutro: "text-foreground",
    brand: "text-primary",
    risco: "text-risco-foreground",
    ruptura: "text-ruptura",
  }[tom];
  const bg = {
    neutro: "bg-secondary text-secondary-foreground",
    brand: "bg-primary/10 text-primary",
    risco: "bg-risco/15 text-risco-foreground",
    ruptura: "bg-ruptura/15 text-ruptura",
  }[tom];

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={cn("grid size-8 place-items-center rounded-lg", bg)}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className={cn("mt-2 text-3xl font-semibold tabular-nums", cor)}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
