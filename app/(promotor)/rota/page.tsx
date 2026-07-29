"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { getRotaHoje } from "@/lib/mock";
import { useCounting } from "@/components/promotor/counting-store";
import { empresa, promotorLogado, rota } from "@/lib/mock";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { AlertTriangle, ChevronRight, MapPin } from "lucide-react";
import type { StatusVisita } from "@/lib/types";

const STATUS_LABEL: Record<StatusVisita, string> = {
  pendente: "Pendente",
  em_andamento: "Em andamento",
  visitada: "Visitada",
};

export default function RotaPage() {
  const paradas = getRotaHoje();
  const { getDraft, isFinalizada } = useCounting();

  const paradasComStatus = paradas.map((p) => {
    const draft = getDraft(p.loja.id);
    let status: StatusVisita = "pendente";
    if (isFinalizada(p.loja.id)) status = "visitada";
    else if (draft && Object.keys(draft.linhas).length > 0) status = "em_andamento";
    return { ...p, status };
  });

  const total = paradasComStatus.length;
  const feitas = paradasComStatus.filter((p) => p.status === "visitada").length;

  return (
    <div className="space-y-5 px-4 py-5">
      <header className="space-y-1">
        <p className="text-sm text-muted-foreground">
          Olá, {promotorLogado.nome.split(" ")[0]} 👋
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Rota do dia</h1>
        <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
            {empresa.nome}
          </span>
          {rota.nome}
        </p>
      </header>

      <div className="rounded-2xl border bg-card p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">Progresso</span>
          <span className="text-muted-foreground">
            {feitas} de {total} lojas
          </span>
        </div>
        <Progress value={total ? (feitas / total) * 100 : 0} className="h-2" />
      </div>

      <ul className="space-y-3">
        {paradasComStatus.map((p, i) => (
          <motion.li
            key={p.loja.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              href={`/loja/${p.loja.id}`}
              className={cn(
                "group flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-all hover:border-primary/40 hover:shadow-md active:scale-[0.99]",
                p.status === "visitada" && "opacity-70",
              )}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                {p.ordem}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{p.loja.nome}</span>
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                    {p.rede.nome}
                  </span>
                </div>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <MapPin className="size-3 shrink-0" />
                  {p.loja.endereco}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      p.status === "visitada" && "bg-ok/15 text-ok-foreground",
                      p.status === "em_andamento" && "bg-risco/15 text-risco-foreground",
                      p.status === "pendente" && "bg-muted text-muted-foreground",
                    )}
                  >
                    {STATUS_LABEL[p.status]}
                  </span>
                  {p.rupturasConhecidas > 0 && (
                    <span className="flex items-center gap-1 text-xs font-medium text-ruptura">
                      <AlertTriangle className="size-3" />
                      {p.rupturasConhecidas} em ruptura
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
