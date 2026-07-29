import { cn } from "@/lib/utils";
import type { EstadoRuptura } from "@/lib/giro";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

const CONFIG: Record<
  EstadoRuptura,
  { label: string; className: string; Icon: typeof CheckCircle2 }
> = {
  ok: {
    label: "OK",
    className: "bg-ok/15 text-ok-foreground ring-ok/30",
    Icon: CheckCircle2,
  },
  risco: {
    label: "Risco",
    className: "bg-risco/15 text-risco-foreground ring-risco/40",
    Icon: AlertTriangle,
  },
  ruptura: {
    label: "Ruptura",
    className: "bg-ruptura/15 text-ruptura ring-ruptura/40",
    Icon: XCircle,
  },
};

export function StatusBadge({
  estado,
  className,
  showIcon = true,
}: {
  estado: EstadoRuptura;
  className?: string;
  showIcon?: boolean;
}) {
  const { label, className: c, Icon } = CONFIG[estado];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        c,
        className,
      )}
    >
      {showIcon && <Icon className="size-3" />}
      {label}
    </span>
  );
}
