"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  getDashboard,
  getSkusCriticos,
  empresa,
} from "@/lib/mock";
import { estadoRuptura } from "@/lib/giro";
import { KpiCard } from "@/components/supervisor/kpi-card";
import { StatusBadge } from "@/components/status-badge";
import { Progress } from "@/components/ui/progress";
import { formatarPercent, tempoRelativo } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ChevronRight,
  Store,
  Target,
  XCircle,
} from "lucide-react";

export default function DashboardPage() {
  const lojas = getDashboard();

  const totalRuptura = lojas.reduce((s, l) => s + l.emRuptura, 0);
  const totalRisco = lojas.reduce((s, l) => s + l.emRiscoRuptura, 0);
  const cumprimentoMedio =
    lojas.reduce((s, l) => s + l.cumprimentoRota, 0) / (lojas.length || 1);

  // Rupturas em destaque: SKUs críticos de todas as lojas, ruptura antes de risco.
  const criticos = lojas
    .flatMap((l) =>
      getSkusCriticos(l.loja.id).map((c) => ({ ...c, loja: l.loja, rede: l.rede })),
    )
    .sort((a, b) => {
      const rank = (e: string) => (e === "ruptura" ? 0 : 1);
      return rank(estadoRuptura(a.giro)) - rank(estadoRuptura(b.giro));
    })
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">{empresa.nome}</p>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Lojas atendidas" value={lojas.length} Icon={Store} tom="brand" />
        <KpiCard
          label="Em ruptura"
          value={totalRuptura}
          Icon={XCircle}
          tom="ruptura"
          hint="SKUs zerados agora"
        />
        <KpiCard
          label="Em risco"
          value={totalRisco}
          Icon={AlertTriangle}
          tom="risco"
          hint="ruptura prevista"
        />
        <KpiCard
          label="Cumprimento"
          value={formatarPercent(cumprimentoMedio)}
          Icon={Target}
          hint="média da rota"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Rupturas em destaque */}
        <section className="lg:col-span-2">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <AlertTriangle className="size-4 text-ruptura" />
            Rupturas em destaque
          </h2>
          <div className="space-y-2">
            {criticos.length === 0 && (
              <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
                Nenhuma ruptura no momento. 🎉
              </p>
            )}
            {criticos.map((c, i) => (
              <motion.div
                key={c.loja.id + c.sku.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  href={`/supervisor/loja/${c.loja.id}`}
                  className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm transition-colors hover:border-primary/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.sku.nome}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.loja.nome} · {c.rede.nome}
                    </p>
                  </div>
                  <StatusBadge estado={estadoRuptura(c.giro)} showIcon={false} />
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Lojas */}
        <section className="lg:col-span-3">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            <Store className="size-4 text-primary" />
            Lojas
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {lojas.map((l, i) => (
              <motion.div
                key={l.loja.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  href={`/supervisor/loja/${l.loja.id}`}
                  className="group block rounded-2xl border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{l.loja.nome}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {l.rede.nome} · {tempoRelativo(l.ultimaVisitaEm)}
                      </p>
                    </div>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-xs">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 font-medium",
                        l.emRuptura > 0
                          ? "bg-ruptura/15 text-ruptura"
                          : "bg-ok/15 text-ok-foreground",
                      )}
                    >
                      {l.emRuptura} ruptura{l.emRuptura === 1 ? "" : "s"}
                    </span>
                    <span className="rounded-full bg-risco/15 px-2 py-0.5 font-medium text-risco-foreground">
                      {l.emRiscoRuptura} em risco
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>Cumprimento</span>
                      <span>{formatarPercent(l.cumprimentoRota)}</span>
                    </div>
                    <Progress value={l.cumprimentoRota * 100} className="h-1.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
