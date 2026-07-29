"use client";

import type { PontoHistorico } from "@/lib/types";
import { formatarData } from "@/lib/format";

/**
 * Gráfico de evolução (SVG inline, sem dependência): linha/área de estoque
 * + barras de giro por visita. Mostra visualmente o consumo entre visitas.
 */
export function EvolutionChart({ pontos }: { pontos: PontoHistorico[] }) {
  const W = 520;
  const H = 200;
  const pad = { top: 16, right: 16, bottom: 28, left: 28 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  if (pontos.length === 0) {
    return (
      <div className="grid h-48 place-items-center text-sm text-muted-foreground">
        Sem histórico.
      </div>
    );
  }

  const maxEstoque = Math.max(...pontos.map((p) => p.estoque), 1);
  const maxGiro = Math.max(...pontos.map((p) => p.giro), 1);

  const x = (i: number) =>
    pad.left + (pontos.length === 1 ? innerW / 2 : (i / (pontos.length - 1)) * innerW);
  const yEstoque = (v: number) => pad.top + innerH - (v / maxEstoque) * innerH;

  const linha = pontos.map((p, i) => `${x(i)},${yEstoque(p.estoque)}`).join(" ");
  const area = `${pad.left},${pad.top + innerH} ${linha} ${x(pontos.length - 1)},${
    pad.top + innerH
  }`;

  const barW = Math.min(24, innerW / pontos.length / 2);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label="Evolução de estoque e giro"
    >
      <defs>
        <linearGradient id="giroArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Barras de giro (consumo na janela) */}
      {pontos.map((p, i) => {
        const h = (p.giro / maxGiro) * innerH * 0.5;
        return (
          <rect
            key={`g-${i}`}
            x={x(i) - barW / 2}
            y={pad.top + innerH - h}
            width={barW}
            height={h}
            rx={3}
            className="fill-risco/50"
          />
        );
      })}

      {/* Área + linha de estoque */}
      <polygon points={area} fill="url(#giroArea)" />
      <polyline
        points={linha}
        fill="none"
        stroke="var(--brand)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Pontos + rótulos de estoque */}
      {pontos.map((p, i) => (
        <g key={`p-${i}`}>
          <circle cx={x(i)} cy={yEstoque(p.estoque)} r={4} fill="var(--brand)" />
          <text
            x={x(i)}
            y={yEstoque(p.estoque) - 8}
            textAnchor="middle"
            className="fill-foreground text-[10px] font-medium"
          >
            {p.estoque}
          </text>
          <text
            x={x(i)}
            y={H - 8}
            textAnchor="middle"
            className="fill-muted-foreground text-[10px]"
          >
            {formatarData(p.data)}
          </text>
        </g>
      ))}
    </svg>
  );
}
