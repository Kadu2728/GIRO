# CLAUDE.md — GIRO

Regras deste projeto. Leia junto com `GIRO_ARCHITECTURE.md` (a especificação completa).

## Contexto
GIRO é um **SaaS B2B multi-tenant** de apoio à execução do promotor de merchandising. PWA para o promotor + painel web para o supervisor. Detalhes completos em `GIRO_ARCHITECTURE.md`.

## Ordem de construção (NÃO pular)
1. **Front-end** (com dados mockados)
2. **Back-end**
3. **Banco de dados**

Trabalhe **uma camada por vez**. Não comece o back-end antes do front estar navegável.

## Stack fixa (não trocar sem eu pedir)
- **Front:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Framer Motion · Lucide React · PWA offline-first
- **Back:** FastAPI · Pydantic v2 · SQLAlchemy 2.0 · Alembic · JWT
- **Banco:** PostgreSQL (Neon)
- **Deploy:** Vercel (front) · Render (back)

## Como trabalhar comigo
- **Mudanças pontuais, não reescritas.** Nunca reescreva um arquivo inteiro quando uma edição cirúrgica resolve.
- **Explique antes de gerar muita coisa.** Passo a passo, sem despejar tudo de uma vez.
- **Feedback honesto.** Se uma decisão minha for ruim, me fale — não valide por validar.
- **Pergunte quando estiver ambíguo** em vez de assumir.
- Português (BR), tom direto.

## Regras técnicas inegociáveis
- **Isolamento multi-tenant:** toda query de dado de negócio filtra por `empresa_id` vindo do **token JWT**, nunca do corpo da requisição. Uma empresa jamais vê dado de outra.
- **Redes e lojas são compartilhadas** (fora do tenant); todo o resto é escopado por `empresa`.
- **Giro é sempre calculado**, nunca digitado nem armazenado como campo editável.
- **Offline-first no app do promotor:** contagem grava no IndexedDB primeiro, sincroniza depois.
- **Segredos em variáveis de ambiente.** Nada de credencial hardcoded.
- **Dados fictícios** em qualquer exemplo/seed (portfólio público).

## Ambiente (Windows)
- Usuário do Windows é `Windows 11` (com espaço) → **sempre use aspas em paths no PowerShell**.
  Ex.: `cd "C:\Users\Windows 11\projetos\giro"`

## Convenções de código
- TypeScript estrito; sem `any` sem justificativa.
- Componentes shadcn/ui como base; evitar reinventar UI.
- Nomes de rotas/arquivos em inglês; textos de UI em português.
- Commits pequenos e descritivos.
