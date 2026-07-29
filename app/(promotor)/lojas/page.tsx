"use client";

import Link from "next/link";
import { getRotaHoje } from "@/lib/mock";
import { ChevronRight, MapPin } from "lucide-react";

export default function LojasPage() {
  const paradas = getRotaHoje();
  return (
    <div className="space-y-4 px-4 py-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Minhas lojas</h1>
        <p className="text-sm text-muted-foreground">
          {paradas.length} lojas atendidas
        </p>
      </header>
      <ul className="space-y-2.5">
        {paradas.map((p) => (
          <li key={p.loja.id}>
            <Link
              href={`/loja/${p.loja.id}`}
              className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40"
            >
              <span className="grid size-9 place-items-center rounded-full bg-secondary text-secondary-foreground">
                <MapPin className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.loja.nome}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {p.rede.nome} · {p.loja.endereco}
                </p>
              </div>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
