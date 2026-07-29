# GIRO — Documento de Arquitetura

> Fonte de verdade do projeto. Leia este arquivo por completo antes de escrever qualquer código.
> Ordem de construção: **Front-end → Back-end → Banco de dados** (camada por camada, sem pular).

---

## 1. Visão do produto

O **GIRO** é uma plataforma **SaaS B2B multi-tenant** de apoio à execução do promotor de merchandising.

Qualquer empresa que emprega promotores (Panco, Bauducco, Nestlé, marcas regionais, etc.) assina a plataforma, cadastra seus promotores, produtos e rotas. O promotor usa o **PWA** no celular corporativo para fazer a contagem de estoque de gôndola dentro de qualquer rede de mercado (Assaí, Atacadão, Tenda, Carrefour...).

A proposta **não é digitalizar a ficha de papel** — é transformar cada contagem em decisão: calcular giro, sinalizar ruptura e dar visão consolidada da operação para supervisores.

### O que o produto entrega
- **Promotor:** contagem digital rápida (lista pré-cadastrada, código de barras, foto), giro calculado automaticamente desde a última visita, alerta de ruptura, priorização de reposição — funcionando **offline**.
- **Coordenação:** dashboard em tempo real de todas as lojas e redes, rupturas em destaque, histórico de estoque, cumprimento de rota e desempenho da equipe.

### Regra honesta de negócio (importante no design)
O número de estoque vem da **contagem do promotor em campo**, NÃO do ERP do varejista (nenhuma empresa tem acesso ao estoque interno da rede). Isso é o padrão do setor. O sistema apoia a decisão; não substitui a experiência do promotor nem resolve fatores externos (falta de produto, restrição de loja).

---

## 2. Princípios de arquitetura

1. **Multi-tenant com isolamento total.** Toda entidade de negócio é escopada por `empresa` (tenant). Uma empresa NUNCA enxerga dado de outra. Isolamento é requisito de segurança nº 1.
2. **Redes/lojas são compartilhadas.** "Assaí Interlagos" é o mesmo para todas as empresas — vive fora do escopo do tenant.
3. **Giro é derivado, nunca digitado.** Contagem é o dado bruto; giro é sempre calculado comparando contagens.
4. **Offline-first no app do promotor.** Mercado tem sinal ruim; a contagem grava local e sincroniza depois.
5. **Mudanças pontuais.** Construir camada por camada, sem reescrever o que já funciona.

---

## 3. Stack

**Front-end (PWA)**
- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Framer Motion (microinterações)
- Lucide React (ícones)
- PWA: `next-pwa` ou service worker manual + Web App Manifest
- Offline: IndexedDB (via `idb` ou `Dexie`) para fila de sincronização
- Código de barras: `@zxing/browser` (leitura via câmera)
- Deploy: **Vercel**

**Back-end**
- FastAPI (Python) + Pydantic v2
- SQLAlchemy 2.0 (ORM) + Alembic (migrations)
- Autenticação: JWT (access + refresh), escopo por tenant no token
- Upload de fotos: storage externo (ex. Cloudinary ou S3-compatible) — só a URL vai no banco
- Deploy: **Render** (ou Railway)

**Banco**
- PostgreSQL (**Neon**)

---

## 4. Ordem de construção (camadas)

### Camada 1 — Front-end (COMEÇAR AQUI)
Construir a UI com dados **mockados** (fixtures locais em TypeScript), sem back-end ainda. Isso valida o fluxo e as telas antes de qualquer API.

Telas mínimas do PWA do promotor:
1. **Login** (email/senha).
2. **Rota do dia** — lista de lojas a visitar, com status (visitada / pendente).
3. **Loja / contagem** — confirmação de presença, lista de SKUs pré-cadastrada, contagem por stepper (+/−), leitura de código de barras, campo de reposição, foto da gôndola.
4. **Resultado da visita** — giro por SKU, itens em ruptura (vermelho), previsão de ruptura.

Telas mínimas do painel do supervisor (web):
5. **Dashboard** — visão consolidada: lojas, rupturas em destaque, cumprimento de rota.
6. **Detalhe de loja** — histórico de visitas e evolução de estoque por SKU.

Definir aqui os **tipos TypeScript** (interfaces) que espelham o modelo de dados da Camada 3 — eles viram o contrato que o back-end vai cumprir.

Estrutura sugerida (Next.js App Router):
```
app/
  (auth)/login/
  (promotor)/
    rota/
    loja/[lojaId]/
    visita/[visitaId]/
  (supervisor)/
    dashboard/
    loja/[lojaId]/
components/
  ui/            # shadcn
  promotor/
  supervisor/
lib/
  types.ts       # contrato de dados (espelha o schema)
  mock/          # fixtures pra Camada 1
  offline/       # fila IndexedDB (adicionar quando integrar back)
```

### Camada 2 — Back-end
Implementar a API FastAPI que cumpre o contrato de tipos definido na Camada 1.

Estrutura sugerida:
```
app/
  main.py
  core/
    config.py
    security.py      # JWT, hash de senha, dependência de tenant
  db/
    session.py
    base.py
  models/            # SQLAlchemy (espelha Camada 3)
  schemas/           # Pydantic (request/response)
  api/
    deps.py          # get_current_promotor, get_current_tenant
    routes/
      auth.py
      rotas.py
      lojas.py
      visitas.py
      contagens.py
      giro.py        # endpoints de leitura do giro/ruptura
      dashboard.py
  services/
    giro_service.py  # lógica de cálculo de giro e previsão de ruptura
alembic/
```

Endpoints núcleo (todos escopados por tenant via token):
- `POST /auth/login`, `POST /auth/refresh`
- `GET /rotas/hoje` — rota do promotor logado
- `GET /lojas/{id}/skus` — lista de SKUs da empresa naquela loja
- `POST /visitas` — inicia visita (com geoloc)
- `POST /visitas/{id}/contagens` — lança contagem de um SKU (aceita batch para sync offline)
- `PATCH /visitas/{id}/finalizar`
- `GET /visitas/{id}/giro` — giro calculado + ruptura da visita
- `GET /dashboard` — visão do supervisor (lojas, rupturas, cumprimento)
- `GET /lojas/{id}/historico` — evolução por SKU

**Regra de isolamento:** toda query filtra por `empresa_id` extraído do token. Nunca confiar em `empresa_id` vindo do corpo da requisição.

### Camada 3 — Banco de dados
Materializar o schema abaixo com models SQLAlchemy + migrations Alembic. O front e o back já foram desenhados contra ele.

---

## 5. Modelo de dados (multi-tenant)

### Entidades compartilhadas (fora do tenant)
- **`rede`** — bandeira do varejo (Assaí, Atacadão...). Campos: `id`, `nome`, `formato` (atacarejo | supermercado).
- **`loja`** — unidade física de uma rede. Campos: `id`, `rede_id`, `nome`, `endereco`, `latitude`, `longitude`, `ativa`.

### Entidades do tenant
- **`empresa`** (TENANT) — o cliente SaaS. Campos: `id`, `nome`, `cnpj`, `ativa`, `criado_em`.
- **`promotor`** — `id`, `empresa_id`, `nome`, `email` (único), `senha_hash`, `device_id`, `papel` (promotor | supervisor), `ativo`.
- **`sku`** — produto da empresa. `id`, `empresa_id`, `codigo` (EAN/código de barras), `nome`, `categoria`, `ativo`. Único por (`empresa_id`, `codigo`).
- **`rota`** — `id`, `empresa_id`, `promotor_id`, `nome`.
- **`rota_loja`** — associação N:N. `rota_id`, `loja_id`, `ordem`. PK composta.
- **`visita`** — uma passagem do promotor por uma loja. `id`, `empresa_id`, `promotor_id`, `loja_id`, `iniciada_em`, `finalizada_em`, `latitude`, `longitude`, `sincronizada` (bool — flag offline).
- **`contagem`** — dado bruto por SKU dentro de uma visita. `id`, `visita_id`, `sku_id`, `qtd_estoque`, `qtd_reposta` (default 0), `foto_url`, `criada_em`. Único por (`visita_id`, `sku_id`).

### Lógica de giro (derivada, não armazenada)

Fórmula por SKU, comparando a contagem atual com a anterior **na mesma loja**:

```
giro = max( estoque_anterior + reposto_agora - estoque_atual , 0 )
```

> Interpretação: o que tinha + o que foi reposto − o que sobrou = o que vendeu (girou).
> O `max(…, 0)` evita giro negativo quando houve reposição alta.

View de referência (implementar equivalente no service ou como VIEW no banco):

```sql
CREATE VIEW giro_calculado AS
WITH contagens AS (
    SELECT
        c.id, v.empresa_id, v.loja_id, c.sku_id,
        c.qtd_estoque, c.qtd_reposta, v.iniciada_em,
        LAG(c.qtd_estoque) OVER w AS estoque_anterior,
        LAG(v.iniciada_em)  OVER w AS visita_anterior_em
    FROM contagem c
    JOIN visita v ON v.id = c.visita_id
    WINDOW w AS (PARTITION BY v.loja_id, c.sku_id ORDER BY v.iniciada_em)
)
SELECT
    id, empresa_id, loja_id, sku_id,
    qtd_estoque AS estoque_atual,
    estoque_anterior,
    GREATEST(COALESCE(estoque_anterior,0) + qtd_reposta - qtd_estoque, 0) AS giro,
    EXTRACT(DAY FROM (iniciada_em - visita_anterior_em)) AS dias_desde_ultima,
    iniciada_em
FROM contagens;
```

Derivações em cima da view:
- **Giro semanal:** `giro / dias_desde_ultima * 7`
- **Dias de estoque restante:** `estoque_atual / (giro / dias_desde_ultima)`
- **Ruptura prevista:** dias restantes < intervalo até a próxima visita → item em risco (vermelho).

### Índices essenciais
```sql
CREATE INDEX idx_contagem_sku   ON contagem(sku_id);
CREATE INDEX idx_visita_loja    ON visita(loja_id, iniciada_em DESC);
CREATE INDEX idx_visita_empresa ON visita(empresa_id);
CREATE INDEX idx_sku_empresa    ON sku(empresa_id);
```

---

## 6. Offline-first (app do promotor)

- Cada contagem é gravada **primeiro no IndexedDB**, marcada como não-sincronizada.
- Um worker/serviço tenta enviar ao back (`POST /visitas/{id}/contagens` em batch) quando há conexão.
- Ao confirmar, marca `sincronizada = true` local e no servidor.
- O banco não muda por causa disso — apenas a flag `visita.sincronizada` reflete o estado.
- Conflito: last-write-wins por (`visita_id`, `sku_id`), já que a UNIQUE impede duplicata.

---

## 7. Segurança e privacidade

- Senhas com hash (bcrypt/argon2). Nunca em texto.
- JWT carrega `empresa_id` e `papel`; toda rota deriva o tenant do token.
- Isolamento por tenant validado em TODA query (nunca confiar em id do corpo).
- Fotos em storage externo; só URL no banco.
- Geolocalização usada apenas para validar presença na visita; não expor em URL.

---

## 8. Definição de pronto por camada

- **Camada 1 (front):** todas as telas navegáveis com mock, tipos TS definidos, PWA instalável.
- **Camada 2 (back):** endpoints do núcleo respondendo, JWT + isolamento por tenant, giro calculado no service.
- **Camada 3 (banco):** models + migrations aplicadas no Neon, view/lógica de giro validada com dados de teste.

> Para portfólio público: usar empresas, SKUs e lojas **fictícios**. Dado real de qualquer empregador pode ter confidencialidade.
