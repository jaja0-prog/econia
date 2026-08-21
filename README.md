# EcomAI

## Visão Geral do Projeto
- **Nome**: EcomAI
- **Objetivo**: Plataforma de inteligência artificial para vendedores de Mercado Livre e Shopee — geração de títulos e descrições otimizadas, análise de anúncios, pesquisa de palavras-chave, tendências de mercado, análise de concorrência, calculadora de lucro, score de oportunidade e assistente de IA para tomada de decisão de e-commerce.
- **Stack real (adaptada ao sandbox)**: Hono (backend) + React 19 (SPA) rodando como Cloudflare Worker/Pages, com Cloudflare D1 (SQLite) como banco de dados. A especificação original previa Next.js/Postgres/Supabase; a arquitetura foi mapeada 1:1 em conceito (camadas `/lib/ai`, `/lib/mercadolivre`, `/lib/trends`, `/lib/seo`, `/lib/pricing`, `/lib/analytics`) para o stack Cloudflare, mantendo a mesma separação de responsabilidades.

## Funcionalidades já implementadas e testadas ✅

### Autenticação e conta
- Cadastro (`POST /api/auth/signup`), login (`POST /api/auth/login`), sessão via cookie `httpOnly` (`GET /api/auth/me`), logout.
- Onboarding (`POST /api/onboarding`, `GET /api/onboarding/status`) — marketplaces e objetivos do usuário.
- Configurações de perfil, marketplace, custos padrão e tema (`GET /api/settings`, `PUT /api/settings/profile`, `PUT /api/settings/preferences`).

### Dashboard
- `GET /api/dashboard/summary` — métricas de uso, atividades recentes, top oportunidades e tendências em alta.

### Pesquisa de mercado (dados mock, sempre sinalizados)
- Busca de produtos: `GET /api/products/search?q=` — retorna produtos com `isMock: true`.
- Análise de concorrência: `GET /api/competitors/search?query=` — scores de SEO, oferta, conteúdo, preço e potencial.
- Tendências: `GET /api/trends/search?keyword=` — classificação (EM_ALTA/ESTAVEL/EM_QUEDA), série histórica, termos relacionados.
- Palavras-chave: `GET /api/keywords/search?product=` — **volume de busca sempre `null`** quando não há provedor real configurado (nunca inventamos números), com tendência/concorrência/score de oportunidade calculados.

### Ferramentas de precificação e oportunidade
- Calculadora de lucro: `POST /api/pricing/calculate` — receita, custos totais, lucro, margem, ROI, ponto de equilíbrio e 3 cenários (conservador/realista/otimista).
- Score de oportunidade: `POST /api/opportunities/analyze` — score de demanda/tendência/concorrência/margem/diferenciação, com disclaimer explícito de que é uma estimativa.

### Histórico e atividade
- `GET /api/history?type=` (filtrável por tipo), `DELETE /api/history/:type/:id`.
- Log de atividade automático em toda ação relevante (`activity_logs`).

### Frontend (SPA React 19 + React Router v7)
Todas as 20 páginas da especificação estão implementadas e navegáveis, mais a página de Projetos:
- Landing, Login/Signup, Onboarding
- Dashboard
- **Projetos** (CRUD completo: criar/editar/arquivar/excluir, organiza produtos e análises por loja/linha)
- Gerador de Título, Gerador de Descrição, Otimizador de Anúncio
- Pesquisa de Palavras-chave, Tendências, Pesquisa de Produtos, Análise de Concorrência, Score de Oportunidade
- Calculadora de Lucro
- Assistente de IA (chat)
- Histórico
- Configurações (abas: perfil/IA/marketplace/custos/tema)
- Wizard de Criação de Anúncio (6 etapas guiadas)

Design system: Tailwind CSS (CDN), modo claro/escuro (`class` strategy), sidebar + topbar, componentes `MetricCard`/`ScoreCard`/`ProductCard`/`AiResponse`/`Badge`/`MockDataBadge`/`CopyButton`/skeletons/empty states/error states com retry.

### Infraestrutura
- Build duplo (Vite para o SPA + Vite/Hono para o Worker) unificado em `dist/`.
- Servimento de estáticos via binding automático `env.ASSETS` do Cloudflare Pages (Advanced Mode), com fallback de SPA para `index.html` em rotas client-side.
- Banco D1 com 20 tabelas migradas localmente (`.wrangler/state/v3/d1`).
- Autenticação via Web Crypto API (PBKDF2 + HMAC-SHA256, sem dependências Node).
- Rate limiting diário via `usage_counters`.

## ⚠️ Bloqueio atual conhecido: Geração por IA

Os endpoints que dependem do provedor de IA (`POST /api/ai/title`, `/api/ai/description`, `/api/ai/analyze-listing`, `/api/ai/assistant`) estão **implementados e com validação Zod + repair-retry funcionando**, mas atualmente retornam erro porque **o token da proxy de LLM do ambiente está expirado/inválido a nível de plataforma** (confirmado via chamada direta ao proxy, sem passar pelo código da aplicação — o erro `{"detail":"Invalid or expired token"}` ocorre mesmo assim).

**Como resolver**: acesse a aba **"API Keys"** do projeto no GenSpark, gere uma nova chave e clique em **"Inject"** para reconfigurar o ambiente do sandbox. Depois disso, basta pedir para eu testar novamente — não preciso reiniciar nada manualmente (o `.dev.vars` é regenerado a partir da nova variável de ambiente).

## Resumo dos endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/signup` | Cadastro de usuário |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Usuário autenticado |
| POST | `/api/onboarding` | Concluir onboarding `{marketplaces[], goals[]}` |
| GET | `/api/onboarding/status` | Status do onboarding |
| GET | `/api/dashboard/summary` | Resumo do dashboard |
| GET | `/api/settings` | Configurações do usuário |
| PUT | `/api/settings/profile` | Atualizar perfil |
| PUT | `/api/settings/preferences` | Atualizar preferências |
| GET | `/api/products/search?q=` | Pesquisa de produtos (mock) |
| GET | `/api/competitors/search?query=` | Análise de concorrência (mock) |
| GET | `/api/trends/search?keyword=` | Tendências (mock) |
| GET | `/api/keywords/search?product=` | Palavras-chave (volume real ou `null`) |
| POST | `/api/pricing/calculate` | Calculadora de lucro |
| POST | `/api/opportunities/analyze` | Score de oportunidade |
| GET | `/api/history?type=` | Histórico de ações |
| DELETE | `/api/history/:type/:id` | Excluir item do histórico |
| GET | `/api/projects` | Listar projetos |
| POST | `/api/projects` | Criar projeto |
| GET | `/api/projects/:id` | Detalhe do projeto |
| PUT | `/api/projects/:id` | Atualizar projeto (nome/descrição/status) |
| DELETE | `/api/projects/:id` | Excluir projeto |
| POST | `/api/ai/title` | Gerar títulos (⚠️ bloqueado — token IA) |
| POST | `/api/ai/description` | Gerar descrição (⚠️ bloqueado — token IA) |
| POST | `/api/ai/analyze-listing` | Otimizar anúncio (⚠️ bloqueado — token IA) |
| POST | `/api/ai/assistant` | Chat assistente (⚠️ bloqueado — token IA) |
| GET | `/api/health` | Health check |

## Arquitetura de dados

- **Banco**: Cloudflare D1 (SQLite), 20 tabelas migradas (`users`, `user_preferences`, `activity_logs`, `usage_counters`, histórico de títulos/descrições/análises/pesquisas/tendências/concorrência/preços/oportunidades, `projects`, etc.), todas com `user_id` (isolamento multi-tenant).
- **Camadas de código**:
  - `src/lib/ai/` — cliente do provedor de IA, prompts em arquivos separados, validação Zod + repair-retry (`parseAiJson`/`completeJson`), nunca fabrica dados.
  - `src/lib/mercadolivre/` — provedor de marketplace (Strategy pattern: Mock com `isMock: true` vs Real).
  - `src/lib/trends/` — provedor de tendências (mesmo padrão Mock/Real).
  - `src/lib/seo/`, `src/lib/pricing/`, `src/lib/analytics/` — regras de negócio de SEO, precificação e cálculo de métricas.
  - `src/routes/` — rotas Hono, uma por domínio, consumindo as camadas acima.
  - `src/client/` — SPA React 19 (páginas, componentes, contexts de auth/tema, cliente HTTP tipado).
- **Regra de dados**: nenhum dado é fabricado. Provedores mock são sempre sinalizados (`isMock: true`, badge "🧪 Dados de demonstração"); volume de busca de palavra-chave é `null` até haver um provedor real configurado.

## Guia rápido de uso

1. Acesse a landing page e crie uma conta (`/signup`).
2. Complete o onboarding informando marketplace(s) e objetivo(s).
3. No Dashboard, veja métricas de uso e acesse os atalhos.
4. Use as ferramentas (Título, Descrição, Otimizador, Pesquisa de Produtos/Concorrência/Tendências/Palavras-chave, Calculadora de Lucro, Score de Oportunidade) — resultados baseados em IA real ficam indisponíveis até o token de IA ser renovado; os demais usam dados mock claramente identificados.
5. Use o Wizard de Criação de Anúncio para percorrer o fluxo completo (produto → título → descrição → otimização → margem → resumo final).
6. Consulte o Histórico para revisar/excluir ações anteriores.
7. Ajuste preferências em Configurações (perfil, IA, marketplace, custos padrão, tema claro/escuro).

## Status de implantação (Deployment)

- **Plataforma**: Cloudflare Pages (Workers, Advanced Mode com `_worker.js`)
- **Status local**: ✅ Rodando via PM2 (`wrangler pages dev`), build client + worker sem erros, todos os endpoints não-IA testados e funcionando end-to-end.
- **Status produção**: ❌ Ainda não implantado — implantação será feita somente após validar os fluxos de IA (pendente de renovação do token).
- **Stack**: Hono + TypeScript + React 19 + React Router v7 + Tailwind CSS (CDN) + Cloudflare D1.
- **Repositório Git**: versionado localmente (branch `main`), com backup automático via Genspark SB-Git.
- **Última atualização**: 2026-08-14.

## QA desta rodada (2026-08-14)

- ✅ 11 endpoints não-IA re-testados com nova conta (signup → onboarding → competitors → auth/me): todos OK.
- ✅ `tsc --noEmit` executado em todo o projeto: **0 erros** após correções.
- 🐛 **Bug corrigido**: em `competitors.ts`, o `id` do banco de dados era sobrescrito pelo `id` mock do produto (`{ id, ...product, ...scores }` → `{ ...product, ...scores, id }`), o que quebraria a referência ao registro no histórico.
- 🐛 **2 erros de tipagem corrigidos**: `z.record(z.unknown())` (assinatura de 1 argumento, incompatível com Zod v4 instalado) → `z.record(z.string(), z.unknown())`; `Context` do middleware `requireAuth` sem o generic `Variables`, causando erro de tipo em todo `c.set(...)`.
- ℹ️ 2 avisos de tipo em `jwt.ts`/`password.ts` (incompatibilidade `Uint8Array`/`BufferSource` do `lib.dom.d.ts`) resolvidos com cast explícito — não afetavam runtime (build usa esbuild, sem checagem de tipos), mas foram limpos por rigor.
- ❌ Token da proxy de LLM re-testado diretamente (bypass total da app): ainda `{"detail":"Invalid or expired token"}` — segue exigindo renovação manual via aba "API Keys" → "Inject".

## Próximos passos recomendados

1. Renovar o token da proxy de LLM (aba "API Keys" → gerar → "Inject") e validar os 4 endpoints de IA end-to-end. **Status em 2026-08-21: token rotacionado pelo usuário, mas ainda inválido no proxy — testado via curl direto, bypass total do app.**
2. Verificação manual das páginas no navegador (renderização React, sem erros de console) — feita via Playwright para landing/login/signup/projects, sem erros reais.
3. ~~Criar a página de frontend para o sistema de Projetos~~ ✅ Concluído (`ProjectsPage.tsx`, CRUD completo testado end-to-end).
4. Escolher e executar o caminho de deploy em produção (Cloudflare via conta própria do usuário ou hospedagem gerenciada Genspark).
