import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";

/** Wordmark do GIRO. O ícone de giro (setas circulares) reforça a ideia de rotação de estoque. */
export function Logo({
  className,
  size = "md",
  withText = true,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  withText?: boolean;
}) {
  const box = size === "sm" ? "size-7" : size === "lg" ? "size-11" : "size-9";
  const icon = size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5";
  const text = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-xl";

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "grid place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-2 text-primary-foreground shadow-sm",
          box,
        )}
      >
        <RefreshCw className={cn(icon, "stroke-[2.5]")} />
      </span>
      {withText && (
        <span className={cn("font-semibold tracking-tight", text)}>GIRO</span>
      )}
    </span>
  );
}
