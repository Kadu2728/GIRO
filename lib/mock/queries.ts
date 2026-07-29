/**
 * Consultas sobre as fixtures — montam os view-models das telas (Camada 1).
 * Todo giro aqui é calculado via lib/giro.ts (nunca lido de campo armazenado).
 */

import { calcularGiroSku, estadoRuptura } from "@/lib/giro";
import type {
  Contagem,
  GiroSku,
  LinhaContagem,
  Loja,
  LojaResumo,
  ParadaRota,
  PontoHistorico,
  Rede,
  Sku,
  Visita,
} from "@/lib/types";
import {
  contagens,
  INTERVALO_VISITA_DIAS,
  lojas,
  redes,
  rotaLojas,
  skus,
  visitas,
} from "./fixtures";

// ── Índices rápidos ─────────────────────────────────────────
const lojaPorId = new Map(lojas.map((l) => [l.id, l]));
const redePorId = new Map(redes.map((r) => [r.id, r]));
const skuPorId = new Map(skus.map((s) => [s.id, s]));

export function getLoja(id: string): Loja | undefined {
  return lojaPorId.get(id);
}
export function getRede(id: string): Rede | undefined {
  return redePorId.get(id);
}
export function getSku(id: string): Sku | undefined {
  return skuPorId.get(id);
}
export function getSkusAtivos(): Sku[] {
  return skus.filter((s) => s.ativo);
}

// ── Visitas / contagens ─────────────────────────────────────

/** Visitas de uma loja, mais antiga → mais recente. */
export function visitasDaLoja(lojaId: string): Visita[] {
  return visitas
    .filter((v) => v.lojaId === lojaId)
    .sort((a, b) => a.iniciadaEm.localeCompare(b.iniciadaEm));
}

export function contagensDaVisita(visitaId: string): Contagem[] {
  return contagens.filter((c) => c.visitaId === visitaId);
}

/** Última visita concluída de uma loja (a mais recente do histórico). */
export function ultimaVisita(lojaId: string): Visita | null {
  const vs = visitasDaLoja(lojaId);
  return vs.length ? vs[vs.length - 1] : null;
}

function contagemDe(visitaId: string, skuId: string): Contagem | null {
  return (
    contagens.find((c) => c.visitaId === visitaId && c.skuId === skuId) ?? null
  );
}

// ── Giro de uma visita (compara com a visita imediatamente anterior) ──
export function giroDaVisita(visitaId: string): GiroSku[] {
  const visita = visitas.find((v) => v.id === visitaId);
  if (!visita) return [];

  const historico = visitasDaLoja(visita.lojaId);
  const idx = historico.findIndex((v) => v.id === visitaId);
  const visitaAnterior = idx > 0 ? historico[idx - 1] : null;

  return contagensDaVisita(visitaId).map((atual) => {
    const anterior = visitaAnterior
      ? contagemDe(visitaAnterior.id, atual.skuId)
      : null;
    return calcularGiroSku({
      atual,
      anterior,
      visitaAtual: visita,
      visitaAnterior,
      intervaloProximaVisita: INTERVALO_VISITA_DIAS,
    });
  });
}

/**
 * Giro de uma contagem "de hoje" (rascunho do promotor), comparada com a última
 * visita histórica da loja. É o cálculo que a tela de Resultado usa em tempo real.
 */
export function calcularResultado(
  lojaId: string,
  rascunho: { skuId: string; qtdEstoque: number; qtdReposta: number }[],
): GiroSku[] {
  const anteriorVis = ultimaVisita(lojaId);
  const agoraIso = new Date().toISOString();
  const visitaAtual: Visita = {
    id: "visita-rascunho",
    empresaId: "",
    promotorId: "",
    lojaId,
    iniciadaEm: agoraIso,
    finalizadaEm: null,
    latitude: null,
    longitude: null,
    sincronizada: false,
  };

  return rascunho.map((linha) => {
    const anterior = anteriorVis ? contagemDe(anteriorVis.id, linha.skuId) : null;
    const atual: Contagem = {
      id: "cont-rascunho",
      visitaId: visitaAtual.id,
      skuId: linha.skuId,
      qtdEstoque: linha.qtdEstoque,
      qtdReposta: linha.qtdReposta,
      fotoUrl: null,
      criadaEm: agoraIso,
    };
    return calcularGiroSku({
      atual,
      anterior,
      visitaAtual,
      visitaAnterior: anteriorVis,
      intervaloProximaVisita: INTERVALO_VISITA_DIAS,
    });
  });
}

// ── Rota do dia (promotor) ──────────────────────────────────
export function getRotaHoje(): ParadaRota[] {
  return rotaLojas
    .slice()
    .sort((a, b) => a.ordem - b.ordem)
    .map((rl) => {
      const loja = lojaPorId.get(rl.lojaId)!;
      const rede = redePorId.get(loja.redeId)!;
      const ult = ultimaVisita(rl.lojaId);
      const rupturasConhecidas = ult
        ? giroDaVisita(ult.id).filter((g) => g.emRuptura).length
        : 0;
      return {
        loja,
        rede,
        ordem: rl.ordem,
        status: "pendente" as const,
        visitaId: null,
        rupturasConhecidas,
      };
    });
}

// ── Linhas da tela de contagem ──────────────────────────────
export function getLinhasContagem(lojaId: string): LinhaContagem[] {
  const ult = ultimaVisita(lojaId);
  const girosAnteriores = ult ? giroDaVisita(ult.id) : [];
  const giroPorSku = new Map(girosAnteriores.map((g) => [g.skuId, g]));

  return getSkusAtivos().map((sku) => ({
    sku,
    qtdEstoque: 0,
    qtdReposta: 0,
    fotoUrl: null,
    giroAnterior: giroPorSku.get(sku.id) ?? null,
  }));
}

// ── Dashboard do supervisor ─────────────────────────────────
export function getDashboard(): LojaResumo[] {
  return rotaLojas
    .slice()
    .sort((a, b) => a.ordem - b.ordem)
    .map((rl) => {
      const loja = lojaPorId.get(rl.lojaId)!;
      const rede = redePorId.get(loja.redeId)!;
      const ult = ultimaVisita(rl.lojaId);
      const giros = ult ? giroDaVisita(ult.id) : [];
      const emRuptura = giros.filter((g) => estadoRuptura(g) === "ruptura").length;
      const emRiscoRuptura = giros.filter((g) => estadoRuptura(g) === "risco").length;
      // Cumprimento de rota (mock): mais adiantado nas primeiras paradas.
      const cumprimentoRota = Math.max(0, 1 - (rl.ordem - 1) * 0.18);
      return {
        loja,
        rede,
        ultimaVisitaEm: ult ? ult.iniciadaEm : null,
        totalSkus: giros.length,
        emRuptura,
        emRiscoRuptura,
        cumprimentoRota,
      };
    });
}

export function getResumoLoja(lojaId: string): LojaResumo | undefined {
  return getDashboard().find((r) => r.loja.id === lojaId);
}

// ── Histórico de estoque por SKU (Detalhe de loja) ──────────
export function getHistoricoSku(lojaId: string, skuId: string): PontoHistorico[] {
  const vs = visitasDaLoja(lojaId);
  return vs.map((v) => {
    const c = contagemDe(v.id, skuId);
    const giros = giroDaVisita(v.id);
    const g = giros.find((x) => x.skuId === skuId);
    return {
      data: v.iniciadaEm,
      estoque: c ? c.qtdEstoque : 0,
      giro: g ? g.giro : 0,
    };
  });
}

/** SKUs que estão em ruptura ou risco na última visita da loja (para destaque). */
export function getSkusCriticos(lojaId: string): { sku: Sku; giro: GiroSku }[] {
  const ult = ultimaVisita(lojaId);
  if (!ult) return [];
  return giroDaVisita(ult.id)
    .filter((g) => estadoRuptura(g) !== "ok")
    .map((g) => ({ sku: skuPorId.get(g.skuId)!, giro: g }))
    .sort((a, b) => {
      const rank = (e: string) => (e === "ruptura" ? 0 : 1);
      return rank(estadoRuptura(a.giro)) - rank(estadoRuptura(b.giro));
    });
}
