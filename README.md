# GIRO

**SaaS B2B multi-tenant de apoio à execução do promotor de merchandising.**
PWA offline-first para o promotor em campo + painel web para o supervisor.

> A proposta não é digitalizar a ficha de papel — é transformar cada contagem de
> gôndola em decisão: **giro calculado**, **alerta de ruptura** e visão consolidada
> da operação. Especificação completa em [`GIRO_ARCHITECTURE.md`](./GIRO_ARCHITECTURE.md).

---

## Telas

**Promotor (PWA mobile)**
- `/login` — acesso (com atalhos de demo para os dois perfis)
- `/rota` — rota do dia com status e progresso
- `/loja/[lojaId]` — contagem: presença, busca, filtros (todos/pendentes/críticos),
  scan de código em modal, stepper +/−, reposição, foto e **registro de ruptura**
- `/loja/[lojaId]/resultado` — giro por SKU, itens em ruptura/risco, estado de sincronização

**Supervisor (painel web)**
- `/supervisor/dashboard` — KPIs, rupturas em destaque, cumprimento de rota
- `/supervisor/loja/[lojaId]` — histórico e evolução de estoque por SKU

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui ·
Framer Motion · Lucide · PWA (manifest + service worker).

## Rodando

```bash
npm install
npm run dev      # http://localhost:3000
```

Scripts: `npm run build` (produção) · `npm run lint` · `node scripts/gen-icons.mjs` (regenera ícones do PWA).

## Estrutura

```
app/
  (auth)/login/            # login
  (promotor)/              # PWA do promotor (route group, casca mobile)
    rota/  loja/[lojaId]/  lojas/  perfil/
  supervisor/              # painel do supervisor (casca desktop)
    dashboard/  loja/[lojaId]/  lojas/
  manifest.ts              # Web App Manifest
components/
  ui/                      # shadcn/ui
  promotor/ supervisor/    # componentes por contexto
  brand/  pwa/
lib/
  types.ts                 # contrato de dados (espelha o schema)
  giro.ts                  # cálculo de giro (derivado, nunca digitado)
  format.ts
  mock/                    # fixtures fictícias + queries de view-model
public/sw.js               # service worker offline-first
```

## Regras de negócio já refletidas no front

- **Giro é sempre calculado** (`lib/giro.ts`), nunca digitado ou armazenado.
- **Ruptura só existe se for conferida**: um SKU não tocado é "não contei", não
  "estoque zero". A tela de contagem tem ação explícita de *Sem estoque na gôndola* —
  sem isso, ruptura seria impossível de registrar.
- **Offline-first**: a contagem grava primeiro no cliente (localStorage na Camada 1,
  IndexedDB na integração), o app detecta a conexão real e esvazia a fila quando o
  sinal volta.
- **Multi-tenant**: os tipos já preveem `empresaId`; na Camada 2 o isolamento vem do JWT.

## Sobre os dados de demonstração

A **PANCO** aparece como empresa-exemplo do tenant. Apenas o **nome** é real —
CNPJ, promotores, lojas, códigos de barras, estoques, contagens e todos os números
são **fictícios** e gerados por seed determinística (`lib/mock/fixtures.ts`).
Nenhum dado operacional real de empregador está neste repositório.

## Escopo

Este repositório é um **showcase de front-end**: a aplicação completa rodando com
dados mockados, sem back-end. A arquitetura de dados foi desenhada por inteiro
(`lib/types.ts` espelha o schema multi-tenant, com `empresaId` em toda entidade de
negócio), de modo que a camada de API pode ser plugada sem retrabalho de interface —
mas implementá-la está fora do escopo deste projeto.

O documento de arquitetura original, com o modelo de dados, os endpoints previstos
e a lógica de giro em SQL, está em [`GIRO_ARCHITECTURE.md`](./GIRO_ARCHITECTURE.md).
