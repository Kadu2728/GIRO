/**
 * Fixtures de DEMONSTRAÇÃO da Camada 1.
 *
 * Cenário: a PANCO como empresa-exemplo do tenant, abastecendo gôndolas em
 * redes de atacarejo/supermercado de São Paulo.
 *
 * IMPORTANTE (GIRO_ARCHITECTURE.md §8): apenas o NOME da empresa é real. Todo o
 * resto — CNPJ, promotores, lojas, códigos de barras, estoques, contagens e
 * qualquer número — é FICTÍCIO e gerado por seed. Nenhum dado operacional real
 * de empregador entra neste projeto (portfólio público).
 *
 * O histórico de visitas é gerado de forma DETERMINÍSTICA (seed fixa) para que
 * o cálculo de giro (lib/giro.ts) produza resultados estáveis e realistas —
 * alguns SKUs OK, outros em risco, outros em ruptura.
 */

import type {
  Contagem,
  Empresa,
  Loja,
  Promotor,
  Rede,
  Rota,
  RotaLoja,
  Sku,
  Visita,
} from "@/lib/types";

/**
 * Base temporal do mock: o dia de hoje, normalizado para 09:00.
 * Relativa (e não fixa) para o demo nunca "envelhecer" — a última visita é
 * sempre "há 7 dias". A aleatoriedade continua determinística (seed por loja/SKU),
 * então os números não mudam de um dia para o outro.
 */
export const HOJE = (() => {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  return d;
})();

function isoDiasAtras(dias: number, hora = 9): string {
  const d = new Date(HOJE);
  d.setDate(d.getDate() - dias);
  d.setHours(hora, 0, 0, 0);
  return d.toISOString();
}

// ── Tenant ──────────────────────────────────────────────────
/** Tenant de demonstração. CNPJ fictício (placeholder), não é o CNPJ real da empresa. */
export const empresa: Empresa = {
  id: "emp-panco",
  nome: "PANCO",
  cnpj: "00.000.000/0001-00",
  ativa: true,
  criadoEm: isoDiasAtras(400),
};

// ── Compartilhado: redes ────────────────────────────────────
export const redes: Rede[] = [
  { id: "rede-assai", nome: "Assaí", formato: "atacarejo" },
  { id: "rede-atacadao", nome: "Atacadão", formato: "atacarejo" },
  { id: "rede-tenda", nome: "Tenda Atacado", formato: "atacarejo" },
  { id: "rede-carrefour", nome: "Carrefour", formato: "supermercado" },
];

// ── Compartilhado: lojas ────────────────────────────────────
export const lojas: Loja[] = [
  {
    id: "loja-assai-interlagos",
    redeId: "rede-assai",
    nome: "Assaí Interlagos",
    endereco: "Av. Interlagos, 3000 — São Paulo/SP",
    latitude: -23.6712,
    longitude: -46.6835,
    ativa: true,
  },
  {
    id: "loja-atacadao-santo-amaro",
    redeId: "rede-atacadao",
    nome: "Atacadão Santo Amaro",
    endereco: "Av. Adolfo Pinheiro, 1200 — São Paulo/SP",
    latitude: -23.6489,
    longitude: -46.7042,
    ativa: true,
  },
  {
    id: "loja-tenda-ipiranga",
    redeId: "rede-tenda",
    nome: "Tenda Ipiranga",
    endereco: "Rua Silva Bueno, 800 — São Paulo/SP",
    latitude: -23.5905,
    longitude: -46.6011,
    ativa: true,
  },
  {
    id: "loja-carrefour-morumbi",
    redeId: "rede-carrefour",
    nome: "Carrefour Morumbi",
    endereco: "Av. Roque Petroni Jr, 900 — São Paulo/SP",
    latitude: -23.6236,
    longitude: -46.7008,
    ativa: true,
  },
  {
    id: "loja-assai-jabaquara",
    redeId: "rede-assai",
    nome: "Assaí Jabaquara",
    endereco: "Av. Eng. Armando de Arruda Pereira, 4000 — São Paulo/SP",
    latitude: -23.6488,
    longitude: -46.6412,
    ativa: true,
  },
  {
    id: "loja-atacadao-guarulhos",
    redeId: "rede-atacadao",
    nome: "Atacadão Guarulhos",
    endereco: "Rod. Presidente Dutra, km 225 — Guarulhos/SP",
    latitude: -23.4543,
    longitude: -46.5337,
    ativa: true,
  },
];

// ── Tenant: promotores (pessoas fictícias, domínio .demo) ───
export const promotores: Promotor[] = [
  {
    id: "prom-rafael",
    empresaId: empresa.id,
    nome: "Rafael Nogueira",
    email: "rafael.nogueira@panco.demo",
    deviceId: "device-rafael-01",
    papel: "promotor",
    ativo: true,
  },
  {
    id: "sup-camila",
    empresaId: empresa.id,
    nome: "Camila Duarte",
    email: "camila.duarte@panco.demo",
    deviceId: null,
    papel: "supervisor",
    ativo: true,
  },
];

export const promotorLogado = promotores[0];
export const supervisorLogado = promotores[1];

// ── Tenant: SKUs (categorias de panificação; códigos FICTÍCIOS) ──
export const skus: Sku[] = [
  { id: "sku-forma-tradicional", empresaId: empresa.id, codigo: "7891000010101", nome: "Pão de Forma Tradicional 500g", categoria: "Pães", ativo: true },
  { id: "sku-forma-integral", empresaId: empresa.id, codigo: "7891000010118", nome: "Pão de Forma Integral 500g", categoria: "Pães", ativo: true },
  { id: "sku-bisnaguinha", empresaId: empresa.id, codigo: "7891000010125", nome: "Bisnaguinha 300g", categoria: "Pães", ativo: true },
  { id: "sku-hamburguer", empresaId: empresa.id, codigo: "7891000010132", nome: "Pão de Hambúrguer 6un", categoria: "Pães", ativo: true },
  { id: "sku-hot-dog", empresaId: empresa.id, codigo: "7891000010149", nome: "Pão de Hot Dog 8un", categoria: "Pães", ativo: true },
  { id: "sku-bolo-laranja", empresaId: empresa.id, codigo: "7891000020101", nome: "Bolo de Laranja 300g", categoria: "Bolos", ativo: true },
  { id: "sku-bolo-chocolate", empresaId: empresa.id, codigo: "7891000020118", nome: "Bolo de Chocolate 300g", categoria: "Bolos", ativo: true },
  { id: "sku-rosca-coco", empresaId: empresa.id, codigo: "7891000020125", nome: "Rosca de Coco 400g", categoria: "Bolos", ativo: true },
  { id: "sku-torrada-tradicional", empresaId: empresa.id, codigo: "7891000030101", nome: "Torrada Tradicional 140g", categoria: "Torradas", ativo: true },
  { id: "sku-croutons", empresaId: empresa.id, codigo: "7891000030118", nome: "Croutons Alho 80g", categoria: "Torradas", ativo: true },
  { id: "sku-bengalinha", empresaId: empresa.id, codigo: "7891000010156", nome: "Pão Bengalinha 200g", categoria: "Pães", ativo: true },
  { id: "sku-pao-doce", empresaId: empresa.id, codigo: "7891000020132", nome: "Pão Doce Trançado 300g", categoria: "Doces", ativo: true },
];

// ── Tenant: rota do promotor ────────────────────────────────
export const rota: Rota = {
  id: "rota-rafael-zona-sul",
  empresaId: empresa.id,
  promotorId: promotorLogado.id,
  nome: "Zona Sul — Segunda",
};

// Ordem de visita da rota de hoje (5 lojas).
export const rotaLojas: RotaLoja[] = [
  { rotaId: rota.id, lojaId: "loja-assai-interlagos", ordem: 1 },
  { rotaId: rota.id, lojaId: "loja-atacadao-santo-amaro", ordem: 2 },
  { rotaId: rota.id, lojaId: "loja-tenda-ipiranga", ordem: 3 },
  { rotaId: rota.id, lojaId: "loja-carrefour-morumbi", ordem: 4 },
  { rotaId: rota.id, lojaId: "loja-assai-jabaquara", ordem: 5 },
];

/** Intervalo padrão (dias) entre visitas do promotor à mesma loja — base do alerta de ruptura. */
export const INTERVALO_VISITA_DIAS = 7;

// ─────────────────────────────────────────────────────────────
// Geração determinística de histórico (visitas + contagens)
// ─────────────────────────────────────────────────────────────

/** RNG determinístico (mulberry32) para histórico reprodutível. */
function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface HistoricoGerado {
  visitas: Visita[];
  contagens: Contagem[];
}

/**
 * Gera 3 visitas históricas por loja (21, 14, 7 dias atrás) + contagens por SKU,
 * simulando consumo (giro) e reposição. A visita "de hoje" fica pendente (sem
 * contagem) para o promotor preencher no app.
 */
function gerarHistorico(): HistoricoGerado {
  const visitas: Visita[] = [];
  const contagens: Contagem[] = [];
  const diasHistorico = [21, 14, 7];

  for (const rl of rotaLojas) {
    const seed = hashStr(rl.lojaId);
    const rand = rng(seed);

    // Estoque inicial por SKU (capacidade da gôndola), determinístico por loja+sku.
    const estoqueBase = new Map<string, number>();
    for (const sku of skus) {
      const base = 12 + Math.floor(rng(hashStr(rl.lojaId + sku.id))() * 24); // 12..35
      estoqueBase.set(sku.id, base);
    }

    // Estado corrente de estoque por SKU ao longo do tempo.
    const estoqueAtual = new Map<string, number>(estoqueBase);

    diasHistorico.forEach((dias, idx) => {
      const visitaId = `vis-${rl.lojaId}-${dias}`;
      visitas.push({
        id: visitaId,
        empresaId: empresa.id,
        promotorId: promotorLogado.id,
        lojaId: rl.lojaId,
        iniciadaEm: isoDiasAtras(dias, 8 + rl.ordem),
        finalizadaEm: isoDiasAtras(dias, 9 + rl.ordem),
        latitude: null,
        longitude: null,
        sincronizada: true,
      });

      for (const sku of skus) {
        const base = estoqueBase.get(sku.id)!;
        let estoque = estoqueAtual.get(sku.id)!;

        // Consumo desde a última visita (giro real "escondido" no mock).
        const venda = Math.floor(rand() * (base * 0.7));
        estoque = Math.max(estoque - venda, 0);

        // Reposição: o promotor repõe até perto da capacidade (exceto último ponto,
        // onde deixamos alguns em risco/ruptura de propósito na visita mais recente).
        let reposta = 0;
        if (idx < diasHistorico.length - 1) {
          reposta = Math.max(base - estoque - Math.floor(rand() * 4), 0);
        } else {
          // Última visita histórica: alguns SKUs ficam baixos ou zerados.
          const cenario = rng(hashStr(sku.id + rl.lojaId))();
          if (cenario < 0.18) {
            estoque = 0; // ruptura: gôndola zerada e sem produto pra repor
            reposta = 0;
          } else if (cenario < 0.4) {
            estoque = Math.max(2, Math.floor(base * 0.15)); // risco: estoque baixo
            reposta = Math.floor(rand() * 3);
          } else {
            reposta = Math.max(base - estoque - Math.floor(rand() * 6), 0);
          }
        }

        const estoqueFinal = estoque + reposta;
        estoqueAtual.set(sku.id, estoqueFinal);

        contagens.push({
          id: `cont-${visitaId}-${sku.id}`,
          visitaId,
          skuId: sku.id,
          qtdEstoque: estoqueFinal,
          qtdReposta: reposta,
          fotoUrl: null,
          criadaEm: isoDiasAtras(dias, 9 + rl.ordem),
        });
      }
    });
  }

  return { visitas, contagens };
}

const historico = gerarHistorico();
export const visitas: Visita[] = historico.visitas;
export const contagens: Contagem[] = historico.contagens;
