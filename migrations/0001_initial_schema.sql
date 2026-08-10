-- ============================================================================
-- EcomAI — Schema inicial
-- Convenções: todas as tabelas de dados de usuário possuem user_id (isolamento
-- multi-tenant). Timestamps em ISO8601 (TEXT) gerados pela aplicação/SQLite.
-- ============================================================================

-- --------------------------------------------------------------------------
-- USERS
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                      -- uuid
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,              -- PBKDF2 (Web Crypto), nunca texto puro
  name TEXT NOT NULL,
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free',        -- free | pro | business
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Preferências definidas no onboarding / configurações
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  marketplaces TEXT NOT NULL DEFAULT '[]',   -- JSON array: ["mercadolivre","shopee"]
  goals TEXT NOT NULL DEFAULT '[]',          -- JSON array de objetivos
  ai_model TEXT NOT NULL DEFAULT 'gpt-5-mini',
  ai_temperature REAL NOT NULL DEFAULT 0.7,
  default_commission_pct REAL NOT NULL DEFAULT 12,
  default_packaging_cost REAL NOT NULL DEFAULT 0,
  default_tax_pct REAL NOT NULL DEFAULT 6,
  theme TEXT NOT NULL DEFAULT 'system',      -- light | dark | system
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sessões (JWT persistido para permitir logout/revogação)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- Tokens de recuperação de senha
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- --------------------------------------------------------------------------
-- PROJECTS — agrupamento de um produto e todos os dados relacionados
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  marketplace TEXT NOT NULL DEFAULT 'universal', -- mercadolivre | shopee | universal
  status TEXT NOT NULL DEFAULT 'active',          -- active | archived
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);

-- --------------------------------------------------------------------------
-- PRODUCTS — produtos cadastrados pelo usuário (base para geração de anúncios)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  category TEXT,
  brand TEXT,
  model TEXT,
  material TEXT,
  color TEXT,
  target_audience TEXT,
  dimensions TEXT,
  package_contents TEXT,
  compatibility TEXT,
  differentiators TEXT,
  cost_price REAL,
  sale_price REAL,
  attributes TEXT NOT NULL DEFAULT '{}',   -- JSON livre para características extras
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_user ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_project ON products(project_id);

-- --------------------------------------------------------------------------
-- PRODUCT SEARCHES — pesquisas de mercado realizadas (/market/products)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_searches (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  category TEXT,
  price_min REAL,
  price_max REAL,
  marketplace TEXT NOT NULL DEFAULT 'mercadolivre',
  filters TEXT NOT NULL DEFAULT '{}',      -- JSON dos filtros aplicados
  result_count INTEGER NOT NULL DEFAULT 0,
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_product_searches_user ON product_searches(user_id);

-- Produtos retornados de marketplaces (cache do resultado de uma busca)
CREATE TABLE IF NOT EXISTS marketplace_products (
  id TEXT PRIMARY KEY,
  search_id TEXT REFERENCES product_searches(id) ON DELETE CASCADE,
  external_id TEXT,
  marketplace TEXT NOT NULL,
  title TEXT NOT NULL,
  price REAL,
  original_price REAL,
  currency TEXT NOT NULL DEFAULT 'BRL',
  rating REAL,
  reviews_count INTEGER,
  sales_count INTEGER,
  seller_name TEXT,
  seller_id TEXT,
  category TEXT,
  image_url TEXT,
  permalink TEXT,
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_marketplace_products_search ON marketplace_products(search_id);

-- --------------------------------------------------------------------------
-- COMPETITORS — análises de concorrência (/market/competition)
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS competitors (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  source_query TEXT,                        -- url, id ou palavra-chave usada na análise
  external_id TEXT,
  title TEXT NOT NULL,
  price REAL,
  description TEXT,
  keywords TEXT NOT NULL DEFAULT '[]',      -- JSON array
  rating REAL,
  reviews_count INTEGER,
  differentiators TEXT NOT NULL DEFAULT '[]',
  seo_score REAL,
  offer_score REAL,
  content_score REAL,
  price_score REAL,
  potential_score REAL,
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_competitors_user ON competitors(user_id);
CREATE INDEX IF NOT EXISTS idx_competitors_project ON competitors(project_id);

-- --------------------------------------------------------------------------
-- LISTING ANALYSES — resultado do otimizador de anúncios
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS listing_analyses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  input_title TEXT,
  input_description TEXT,
  input_url TEXT,
  marketplace TEXT NOT NULL DEFAULT 'universal',
  overall_score REAL,
  title_score REAL,
  description_score REAL,
  seo_score REAL,
  keyword_score REAL,
  clarity_score REAL,
  conversion_score REAL,
  strengths TEXT NOT NULL DEFAULT '[]',      -- JSON array
  issues TEXT NOT NULL DEFAULT '[]',
  opportunities TEXT NOT NULL DEFAULT '[]',
  recommendations TEXT NOT NULL DEFAULT '[]',
  optimized_title TEXT,
  optimized_description TEXT,
  ai_model TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_listing_analyses_user ON listing_analyses(user_id);

-- --------------------------------------------------------------------------
-- GENERATED TITLES / DESCRIPTIONS
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS generated_titles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  product_input TEXT NOT NULL DEFAULT '{}', -- JSON com os campos do formulário
  platform TEXT NOT NULL DEFAULT 'universal',
  titles TEXT NOT NULL DEFAULT '[]',        -- JSON array de { text, seoScore, ... }
  recommended_title TEXT,
  ai_model TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_generated_titles_user ON generated_titles(user_id);

CREATE TABLE IF NOT EXISTS generated_descriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  product_input TEXT NOT NULL DEFAULT '{}',
  platform TEXT NOT NULL DEFAULT 'universal',
  main_description TEXT,
  benefits TEXT NOT NULL DEFAULT '[]',
  features TEXT NOT NULL DEFAULT '[]',
  specifications TEXT NOT NULL DEFAULT '[]',
  package_contents TEXT NOT NULL DEFAULT '[]',
  important_info TEXT NOT NULL DEFAULT '[]',
  faq TEXT NOT NULL DEFAULT '[]',
  ai_model TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_generated_descriptions_user ON generated_descriptions(user_id);

-- --------------------------------------------------------------------------
-- KEYWORDS
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS keywords (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  product_query TEXT NOT NULL,
  category TEXT,
  country TEXT NOT NULL DEFAULT 'BR',
  marketplace TEXT NOT NULL DEFAULT 'mercadolivre',
  keyword TEXT NOT NULL,
  volume INTEGER,                    -- NULL quando não disponível (nunca fabricado)
  trend TEXT,                        -- em_alta | estavel | em_queda | NULL
  competition TEXT,                  -- baixa | media | alta | NULL
  opportunity_score REAL,
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_keywords_user ON keywords(user_id);

-- --------------------------------------------------------------------------
-- TREND SEARCHES
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS trend_searches (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  keyword TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT 'BR',
  classification TEXT,               -- EM_ALTA | ESTAVEL | EM_QUEDA
  growth_pct REAL,
  seasonality TEXT,
  related_terms TEXT NOT NULL DEFAULT '[]',
  series TEXT NOT NULL DEFAULT '[]',  -- JSON array de { date, value }
  provider TEXT NOT NULL DEFAULT 'mock',
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_trend_searches_user ON trend_searches(user_id);

-- --------------------------------------------------------------------------
-- PROFIT CALCULATIONS
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profit_calculations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  product_name TEXT,
  cost_price REAL NOT NULL,
  sale_price REAL NOT NULL,
  commission_pct REAL NOT NULL DEFAULT 0,
  shipping_cost REAL NOT NULL DEFAULT 0,
  packaging_cost REAL NOT NULL DEFAULT 0,
  tax_pct REAL NOT NULL DEFAULT 0,
  other_costs REAL NOT NULL DEFAULT 0,
  revenue REAL,
  total_costs REAL,
  profit REAL,
  margin_pct REAL,
  roi_pct REAL,
  break_even_units REAL,
  scenarios TEXT NOT NULL DEFAULT '{}',  -- JSON: conservador/realista/otimista
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_profit_calculations_user ON profit_calculations(user_id);

-- --------------------------------------------------------------------------
-- OPPORTUNITIES
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  category TEXT,
  marketplace TEXT NOT NULL DEFAULT 'mercadolivre',
  avg_price REAL,
  demand_score REAL,
  trend_score REAL,
  competition_score REAL,
  margin_score REAL,
  differentiation_score REAL,
  opportunity_score REAL,
  estimated_margin_pct REAL,
  filters TEXT NOT NULL DEFAULT '{}',
  is_mock INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_opportunities_user ON opportunities(user_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_score ON opportunities(opportunity_score);

-- --------------------------------------------------------------------------
-- AI ASSISTANT — conversas e mensagens
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_conversations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Nova conversa',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id);

CREATE TABLE IF NOT EXISTS ai_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL,               -- user | assistant | system
  content TEXT NOT NULL,
  context_snapshot TEXT,            -- JSON opcional com dados da sessão usados
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id);

-- --------------------------------------------------------------------------
-- ACTIVITY LOGS — histórico de atividades e logs técnicos
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,             -- ex: title.generate, description.generate
  entity_type TEXT,                 -- ex: generated_title, competitor
  entity_id TEXT,
  endpoint TEXT,
  status TEXT NOT NULL DEFAULT 'success', -- success | error
  error_message TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON activity_logs(created_at);

-- --------------------------------------------------------------------------
-- RATE LIMITING — controle de uso por plano
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usage_counters (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,             -- ai_generation | search | analysis
  period TEXT NOT NULL,             -- ex: 2026-08-10 (dia) para contagem diária
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, action, period)
);
