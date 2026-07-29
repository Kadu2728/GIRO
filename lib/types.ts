/**
 * GIRO — Contrato de dados (Camada 1).
 *
 * Estes tipos espelham o modelo de dados da Camada 3 (ver GIRO_ARCHITECTURE.md §5)
 * e são o contrato que o back-end (FastAPI/Pydantic) deve cumprir.
 *
 * Convenção: camelCase no front; o back serializa com alias quando necessário.
 * Regra de negócio: `giro` é SEMPRE derivado (ver lib/giro.ts), nunca digitado
 * nem persistido como campo editável.
 */

// ─────────────────────────────────────────────────────────────
// Entidades compartilhadas (fora do tenant)
// ─────────────────────────────────────────────────────────────

export type FormatoRede = "atacarejo" | "supermercado";

export interface Rede {
  id: string;
  nome: string;
  formato: FormatoRede;
}

export interface Loja {
  id: string;
  redeId: string;
  nome: string;
  endereco: string;
  latitude: number;
  longitude: number;
  ativa: boolean;
}

// ─────────────────────────────────────────────────────────────
// Entidades do tenant (escopadas por empresa)
// ─────────────────────────────────────────────────────────────

export interface Empresa {
  id: string;
  nome: string;
  cnpj: string;
  ativa: boolean;
  criadoEm: string; // ISO 8601
}

export type Papel = "promotor" | "supervisor";

/** Nunca inclui senhaHash no contrato do front. */
export interface Promotor {
  id: string;
  empresaId: string;
  nome: string;
  email: string;
  deviceId: string | null;
  papel: Papel;
  ativo: boolean;
}

export interface Sku {
  id: string;
  empresaId: string;
  codigo: string; // EAN / código de barras
  nome: string;
  categoria: string;
  ativo: boolean;
}

export interface Rota {
  id: string;
  empresaId: string;
  promotorId: string;
  nome: string;
}

/** Associação N:N rota↔loja, com ordem de visita. */
export interface RotaLoja {
  rotaId: string;
  lojaId: string;
  ordem: number;
}

export interface Visita {
  id: string;
  empresaId: string;
  promotorId: string;
  lojaId: string;
  iniciadaEm: string; // ISO 8601
  finalizadaEm: string | null;
  latitude: number | null;
  longitude: number | null;
  sincronizada: boolean; // flag offline-first
}

/** Dado bruto por SKU dentro de uma visita. Único por (visitaId, skuId). */
export interface Contagem {
  id: string;
  visitaId: string;
  skuId: string;
  qtdEstoque: number;
  qtdReposta: number; // default 0
  fotoUrl: string | null;
  criadaEm: string; // ISO 8601
}

// ─────────────────────────────────────────────────────────────
// Derivados de giro (calculados, nunca armazenados) — §5
// ─────────────────────────────────────────────────────────────

/** Resultado do cálculo de giro de um SKU numa loja, comparando com a visita anterior. */
export interface GiroSku {
  skuId: string;
  estoqueAtual: number;
  estoqueAnterior: number | null;
  qtdReposta: number;
  /** giro = max(estoqueAnterior + reposto - estoqueAtual, 0) */
  giro: number;
  diasDesdeUltima: number | null;
  giroSemanal: number | null; // giro / dias * 7
  diasRestantes: number | null; // estoqueAtual / (giro/dias)
  emRuptura: boolean; // estoqueAtual === 0
  rupturaPrevista: boolean; // diasRestantes < intervalo até a próxima visita
}

// ─────────────────────────────────────────────────────────────
// View models de UI (Camada 1) — compõem entidades para as telas
// ─────────────────────────────────────────────────────────────

export type StatusVisita = "pendente" | "em_andamento" | "visitada";

/** Item da "Rota do dia" no app do promotor. */
export interface ParadaRota {
  loja: Loja;
  rede: Rede;
  ordem: number;
  status: StatusVisita;
  visitaId: string | null;
  /** rupturas conhecidas da última visita, pra sinalizar antes de entrar. */
  rupturasConhecidas: number;
}

/** Linha da tela de contagem: SKU + contagem atual (rascunho) + giro da última visita. */
export interface LinhaContagem {
  sku: Sku;
  qtdEstoque: number;
  qtdReposta: number;
  fotoUrl: string | null;
  giroAnterior: GiroSku | null;
}

/** Card de loja no dashboard do supervisor. */
export interface LojaResumo {
  loja: Loja;
  rede: Rede;
  ultimaVisitaEm: string | null;
  totalSkus: number;
  emRuptura: number;
  emRiscoRuptura: number;
  cumprimentoRota: number; // 0..1
}

/** Ponto de histórico de estoque de um SKU numa loja (Detalhe de loja). */
export interface PontoHistorico {
  data: string; // ISO 8601
  estoque: number;
  giro: number;
}

// ─────────────────────────────────────────────────────────────
// Auth / sessão
// ─────────────────────────────────────────────────────────────

export interface SessaoUsuario {
  promotor: Promotor;
  empresa: Empresa;
}
