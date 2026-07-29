"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  getHistoricoSku,
  getLoja,
  getRede,
  getResumoLoja,
  getSkusCriticos,
  getSkusAtivos,
  ultimaVisita,
} from "@/lib/mock";
import { estadoRuptura } from "@/lib/giro";
import { KpiCard } from "@/components/supervisor/kpi-card";
import { EvolutionChart } from "@/components/supervisor/evolution-chart";
import { StatusBadge } from "@/components/status-badge";
import { cn } from "@/lib/utils";
import { formatarDataHora, tempoRelativo } from "@/lib/format";
import {
  AlertTriangle,
  ArrowLeft,
  MapPin,
  Package,
  XCircle,
} from "lucide-react";

export default function DetalheLojaPage() {
  const { lojaId } = useParams<{ lojaId: string }>();
  const loja = getLoja(lojaId);
  const rede = loja ? getRede(loja.redeId) : undefined;
  const resumo = getResumoLoja(lojaId);
  const criticos = getSkusCriticos(lojaId);
  const skus = getSkusAtivos();
  const ult = ultimaVisita(lojaId);

  const [skuSel, setSkuSel] = useState(criticos[0]?.sku.id ?? skus[0]?.id);
  const historico = useMemo(
    () => getHistoricoSku(lojaId, skuSel),
    [lojaId, skuSel],
  );

  if (!loja || !rede || !resumo) {
    return (
      <p className="text-sm text-muted-foreground">
        Loja não encontrada.{" "}
        <Link href="/dashboard" className="text-primary underline">
          Voltar
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/supervisor/dashboard"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Dashboard
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{loja.nome}</h1>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5" />
              {rede.nome} · {loja.endereco}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Última visita: {tempoRelativo(resumo.ultimaVisitaEm)}
            {ult && (
              <span className="block text-xs">{formatarDataHora(ult.iniciadaEm)}</span>
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <KpiCard label="SKUs" value={resumo.totalSkus} Icon={Package} tom="brand" />
        <KpiCard label="Em ruptura" value={resumo.emRuptura} Icon={XCircle} tom="ruptura" />
        <KpiCard
          label="Em risco"
          value={resumo.emRiscoRuptura}
          Icon={AlertTriangle}
          tom="risco"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* SKUs críticos */}
        <section className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold">SKUs críticos</h2>
          <div className="space-y-2">
            {criticos.length === 0 && (
              <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
                Todos os SKUs saudáveis nesta loja. 🎉
              </p>
            )}
            {criticos.map(({ sku, giro }) => (
              <button
                key={sku.id}
                onClick={() => setSkuSel(sku.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left shadow-sm transition-colors hover:border-primary/40",
                  skuSel === sku.id && "border-primary ring-1 ring-primary",
                )}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{sku.nome}</p>
                  <p className="text-xs text-muted-foreground">
                    Estoque {giro.estoqueAtual} · girou {Math.round(giro.giro)}
                  </p>
                </div>
                <StatusBadge estado={estadoRuptura(giro)} showIcon={false} />
              </button>
            ))}
          </div>
        </section>

        {/* Histórico do SKU selecionado */}
        <section className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Evolução de estoque</h2>
            <select
              value={skuSel}
              onChange={(e) => setSkuSel(e.target.value)}
              className="max-w-[60%] truncate rounded-lg border bg-background px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              {skus.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-2xl border bg-card p-4 shadow-sm">
            <EvolutionChart pontos={historico} />
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-brand" /> Estoque na gôndola
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-full bg-risco/50" /> Giro na janela
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
