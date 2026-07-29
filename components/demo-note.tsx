import { cn } from "@/lib/utils";
import { Info } from "lucide-react";

/**
 * Aviso de que este é um ambiente de demonstração.
 * O nome da empresa é usado como exemplo; lojas, SKUs, códigos, estoques e
 * números são todos fictícios (GIRO_ARCHITECTURE.md §8).
 */
export function DemoNote({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "flex items-start gap-1.5 rounded-lg bg-muted/60 px-2.5 py-2 text-[11px] leading-snug text-muted-foreground",
        className,
      )}
    >
      <Info className="mt-px size-3 shrink-0" />
      <span>
        Ambiente de demonstração. Lojas, produtos, códigos e números são
        fictícios.
      </span>
    </p>
  );
}
