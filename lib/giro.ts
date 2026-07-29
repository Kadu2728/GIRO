/**
 * Cálculo de giro (GIRO_ARCHITECTURE.md §5).
 *
 * Giro é SEMPRE derivado — comparando a contagem atual com a anterior
 * do mesmo SKU na mesma loja. Nunca é digitado nem persistido.
 *
 *   giro = max(estoqueAnterior + repostoAgora - estoqueAtual, 0)
 *
 * O max(…, 0) evita giro negativo quando houve reposição alta.
 */

import type { Contagem, GiroSku, Visita } from "./types";

const MS_POR_DIA = 1000 * 60 * 60 * 24;

function diasEntre(inicioIso: string, fimIso: string): number {
  const dias = (new Date(fimIso).getTime() - new Date(inicioIso).getTime()) / MS_POR_DIA;
  return Math.max(dias, 0);
}

interface CalcularGiroParams {
  /** Contagem atual (visita mais recente). */
  atual: Contagem;
  /** Contagem imediatamente anterior do mesmo SKU na mesma loja (ou null se 1ª visita). */
  anterior: Contagem | null;
  /** Visitas correspondentes, para medir o intervalo em dias. */
  visitaAtual: Visita;
  visitaAnterior: Visita | null;
  /** Intervalo previsto (em dias) até a próxima visita — base do alerta de ruptura. */
  intervaloProximaVisita: number;
}

/** Calcula o giro de um único SKU a partir de duas contagens consecutivas. */
export function calcularGiroSku({
  atual,
  anterior,
  visitaAtual,
  visitaAnterior,
  intervaloProximaVisita,
}: CalcularGiroParams): GiroSku {
  const estoqueAtual = atual.qtdEstoque;
  const estoqueAnterior = anterior ? anterior.qtdEstoque : null;

  const giro =
    estoqueAnterior === null
      ? 0
      : Math.max(estoqueAnterior + atual.qtdReposta - estoqueAtual, 0);

  const diasDesdeUltima =
    visitaAnterior !== null
      ? diasEntre(visitaAnterior.iniciadaEm, visitaAtual.iniciadaEm)
      : null;

  // Giro semanal e dias restantes só fazem sentido com histórico e giro > 0.
  const giroDiario =
    diasDesdeUltima && diasDesdeUltima > 0 ? giro / diasDesdeUltima : null;

  const giroSemanal = giroDiario !== null ? giroDiario * 7 : null;

  const diasRestantes =
    giroDiario !== null && giroDiario > 0 ? estoqueAtual / giroDiario : null;

  const emRuptura = estoqueAtual <= 0;

  const rupturaPrevista =
    !emRuptura && diasRestantes !== null && diasRestantes < intervaloProximaVisita;

  return {
    skuId: atual.skuId,
    estoqueAtual,
    estoqueAnterior,
    qtdReposta: atual.qtdReposta,
    giro,
    diasDesdeUltima,
    giroSemanal,
    diasRestantes,
    emRuptura,
    rupturaPrevista,
  };
}

/** Classifica o estado de um SKU para pintar a UI (verde/âmbar/vermelho). */
export type EstadoRuptura = "ok" | "risco" | "ruptura";

export function estadoRuptura(giro: GiroSku): EstadoRuptura {
  if (giro.emRuptura) return "ruptura";
  if (giro.rupturaPrevista) return "risco";
  return "ok";
}
