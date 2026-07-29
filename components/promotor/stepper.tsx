"use client";

import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";

/** Stepper +/- com toque grande (mobile). Impede valores negativos. */
export function Stepper({
  value,
  onChange,
  min = 0,
  max = 999,
  label,
  className,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));

  return (
    <div className={cn("space-y-1", className)}>
      {label && (
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Diminuir"
          onClick={() => set(value - 1)}
          disabled={value <= min}
          className="grid size-10 place-items-center rounded-xl border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 active:scale-95"
        >
          <Minus className="size-4" />
        </button>
        <input
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(e) => {
            const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
            set(Number.isNaN(n) ? min : n);
          }}
          className="h-10 w-14 rounded-xl border bg-background text-center text-lg font-semibold tabular-nums outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          aria-label="Aumentar"
          onClick={() => set(value + 1)}
          disabled={value >= max}
          className="grid size-10 place-items-center rounded-xl border bg-background text-foreground transition-colors hover:bg-muted disabled:opacity-40 active:scale-95"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
