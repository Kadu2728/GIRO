"use client";

import { Stepper } from "./stepper";
import { StatusBadge } from "@/components/status-badge";
import { estadoRuptura } from "@/lib/giro";
import { formatarDiasRestantes, formatarNumero } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { GiroSku, Sku } from "@/lib/types";
import { Camera, Check, PackageX, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export interface SkuCountValue {
  qtdEstoque: number;
  qtdReposta: number;
  fotoUrl: string | null;
  conferido: boolean;
}

export function SkuCountCard({
  sku,
  giroAnterior,
  value,
  onChange,
  destacado,
}: {
  sku: Sku;
  giroAnterior: GiroSku | null;
  value: SkuCountValue;
  onChange: (patch: Partial<SkuCountValue>) => void;
  destacado?: boolean;
}) {
  const zerado = value.conferido && value.qtdEstoque === 0;

  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-4 shadow-sm transition-all",
        destacado && "ring-2 ring-primary",
        value.conferido && !zerado && "border-primary/40",
        zerado && "border-ruptura/50 bg-ruptura/[0.03]",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-medium">{sku.nome}</h3>
            {value.conferido && (
              <span
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full",
                  zerado ? "bg-ruptura text-white" : "bg-ok text-white",
                )}
              >
                <Check className="size-3 stroke-[3]" />
              </span>
            )}
          </div>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            {sku.codigo} · {sku.categoria}
          </p>
        </div>
        {giroAnterior && <StatusBadge estado={estadoRuptura(giroAnterior)} />}
      </div>

      {giroAnterior && giroAnterior.giroSemanal !== null && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <TrendingUp className="size-3.5 text-primary" />
          Última visita: girou{" "}
          <strong className="text-foreground">
            {formatarNumero(giroAnterior.giroSemanal)}/sem
          </strong>
          · durava ~{formatarDiasRestantes(giroAnterior.diasRestantes)}
        </p>
      )}

      <div className="mt-3 flex items-end justify-between gap-3">
        <Stepper
          label="Estoque na gôndola"
          value={value.qtdEstoque}
          onChange={(v) => onChange({ qtdEstoque: v })}
        />
        <Stepper
          label="Repus agora"
          value={value.qtdReposta}
          onChange={(v) => onChange({ qtdReposta: v })}
        />
        <button
          type="button"
          onClick={() => {
            const nova = value.fotoUrl ? null : `mock://foto/${sku.id}`;
            onChange({ fotoUrl: nova });
            toast.success(nova ? "Foto anexada" : "Foto removida");
          }}
          aria-label="Foto da gôndola"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border transition-colors active:scale-95",
            value.fotoUrl
              ? "border-primary bg-primary/10 text-primary"
              : "bg-background text-muted-foreground hover:bg-muted",
          )}
        >
          <Camera className="size-4" />
        </button>
      </div>

      {/* Ruptura só existe se o promotor confirmar a gôndola vazia. */}
      <button
        type="button"
        onClick={() => {
          if (zerado) {
            onChange({ conferido: false });
            return;
          }
          onChange({ qtdEstoque: 0, conferido: true });
          toast.error(`${sku.nome}: ruptura registrada`);
        }}
        className={cn(
          "mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-2 text-xs font-medium transition-colors",
          zerado
            ? "border-ruptura/50 bg-ruptura/10 text-ruptura"
            : "text-muted-foreground hover:border-ruptura/40 hover:text-ruptura",
        )}
      >
        <PackageX className="size-3.5" />
        {zerado ? "Ruptura registrada — desfazer" : "Sem estoque na gôndola"}
      </button>
    </div>
  );
}
