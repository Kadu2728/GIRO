"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { calcularResultado, getLoja, getRede, getSku } from "@/lib/mock";
import { useCounting } from "@/components/promotor/counting-store";
import { estadoRuptura, type EstadoRuptura } from "@/lib/giro";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { formatarDiasRestantes, formatarNumero } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  CloudCheck,
  PackageCheck,
  Route,
  Save,
} from "lucide-react";
import type { GiroSku } from "@/lib/types";

const ORDEM: Record<EstadoRuptura, number> = { ruptura: 0, risco: 1, ok: 2 };

export default function ResultadoPage() {
  const { lojaId } = useParams<{ lojaId: string }>();
  const { getDraft } = useCounting();
  const loja = getLoja(lojaId);
  const rede = loja ? getRede(loja.redeId) : undefined;

  const giros = useMemo(() => {
    const draft = getDraft(lojaId);
    if (!draft) return [];
    // Só entra no resultado o que o promotor efetivamente conferiu.
    const rascunho = Object.entries(draft.linhas)
      .filter(([, l]) => l.conferido)
      .map(([skuId, l]) => ({
        skuId,
        qtdEstoque: l.qtdEstoque,
        qtdReposta: l.qtdReposta,
      }));
    return calcularResultado(lojaId, rascunho).sort(
      (a, b) => ORDEM[estadoRuptura(a)] - ORDEM[estadoRuptura(b)],
    );
  }, [getDraft, lojaId]);

  if (!loja || !rede) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loja não encontrada.
      </div>
    );
  }

  const sincronizada = Boolean(getDraft(lojaId)?.sincronizada);
  const emRuptura = giros.filter((g) => estadoRuptura(g) === "ruptura").length;
  const emRisco = giros.filter((g) => estadoRuptura(g) === "risco").length;
  const totalGirado = giros.reduce((s, g) => s + g.giro, 0);

  return (
    <div className="space-y-5 px-4 py-5">
      <header className="space-y-1">
        <Link
          href="/rota"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Rota
        </Link>
        <div className="flex items-center gap-2 pt-1">
          <span className="grid size-9 place-items-center rounded-full bg-ok/15 text-ok">
            <PackageCheck className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold leading-tight">Visita concluída</h1>
            <p className="text-sm text-muted-foreground">
              {loja.nome} · {rede.nome}
            </p>
          </div>
        </div>
      </header>

      {/* Resumo */}
      <div className="grid grid-cols-3 gap-2">
        <ResumoCard valor={totalGirado} rotulo="giraram" tom="brand" />
        <ResumoCard valor={emRisco} rotulo="em risco" tom="risco" />
        <ResumoCard valor={emRuptura} rotulo="em ruptura" tom="ruptura" />
      </div>

      {/* Estado offline-first: nada se perde sem sinal. */}
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl px-3 py-2 text-xs",
          sincronizada
            ? "bg-ok/10 text-ok-foreground"
            : "bg-muted text-muted-foreground",
        )}
      >
        {sincronizada ? (
          <>
            <CloudCheck className="size-3.5 shrink-0" />
            Visita sincronizada com o servidor.
          </>
        ) : (
          <>
            <Save className="size-3.5 shrink-0" />
            Salva no dispositivo — sobe automaticamente quando houver sinal.
          </>
        )}
      </div>

      {giros.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Nenhuma contagem registrada nesta visita.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {giros.map((g, i) => (
            <motion.li
              key={g.skuId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <LinhaGiro giro={g} />
            </motion.li>
          ))}
        </ul>
      )}

      <Button asChild size="lg" className="w-full gap-2">
        <Link href="/rota">
          <Route className="size-4" /> Continuar rota
        </Link>
      </Button>
    </div>
  );
}

function ResumoCard({
  valor,
  rotulo,
  tom,
}: {
  valor: number;
  rotulo: string;
  tom: "brand" | "risco" | "ruptura";
}) {
  const cor =
    tom === "ruptura"
      ? "text-ruptura"
      : tom === "risco"
        ? "text-risco-foreground"
        : "text-primary";
  return (
    <div className="rounded-2xl border bg-card p-3 text-center shadow-sm">
      <p className={`text-2xl font-semibold tabular-nums ${cor}`}>{valor}</p>
      <p className="text-xs text-muted-foreground">{rotulo}</p>
    </div>
  );
}

function LinhaGiro({ giro }: { giro: GiroSku }) {
  const sku = getSku(giro.skuId);
  if (!sku) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-3.5 shadow-sm">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{sku.nome}</span>
          <StatusBadge estado={estadoRuptura(giro)} showIcon={false} />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Estoque {giro.estoqueAtual}
          {giro.estoqueAnterior !== null && ` · antes ${giro.estoqueAnterior}`}
          {giro.qtdReposta > 0 && ` · repôs ${giro.qtdReposta}`}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-lg font-semibold tabular-nums text-primary">
          {formatarNumero(giro.giro)}
        </p>
        <p className="text-[11px] text-muted-foreground">
          dura {formatarDiasRestantes(giro.diasRestantes)}
        </p>
      </div>
    </div>
  );
}
