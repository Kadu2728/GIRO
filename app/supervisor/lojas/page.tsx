"use client";

import Link from "next/link";
import { getDashboard } from "@/lib/mock";
import { tempoRelativo } from "@/lib/format";
import { ChevronRight, Store } from "lucide-react";

export default function SupervisorLojasPage() {
  const lojas = getDashboard();
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Lojas</h1>
        <p className="text-sm text-muted-foreground">
          {lojas.length} lojas na operação
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        {lojas.map((l, i) => (
          <Link
            key={l.loja.id}
            href={`/supervisor/loja/${l.loja.id}`}
            className={`flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 ${
              i > 0 ? "border-t" : ""
            }`}
          >
            <span className="grid size-9 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <Store className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{l.loja.nome}</p>
              <p className="truncate text-xs text-muted-foreground">
                {l.rede.nome} · visitada {tempoRelativo(l.ultimaVisitaEm)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {l.emRuptura > 0 && (
                <span className="rounded-full bg-ruptura/15 px-2 py-0.5 text-xs font-medium text-ruptura">
                  {l.emRuptura} ruptura{l.emRuptura === 1 ? "" : "s"}
                </span>
              )}
              <ChevronRight className="size-4 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
