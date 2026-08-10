// ============================================================================
// EcomAI — Tipos compartilhados entre backend e frontend
// ============================================================================

export type Marketplace = 'mercadolivre' | 'shopee' | 'universal'
export type Theme = 'light' | 'dark' | 'system'
export type Plan = 'free' | 'pro' | 'business'

export interface CloudflareBindings {
  DB: D1Database
}

// -------------------- Users / Auth --------------------

export interface User {
  id: string
  email: string
  name: string
  avatar_url?: string | null
  plan: Plan
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export interface UserPreferences {
  user_id: string
  marketplaces: Marketplace[]
  goals: string[]
  ai_model: string
  ai_temperature: number
  default_commission_pct: number
  default_packaging_cost: number
  default_tax_pct: number
  theme: Theme
}

// -------------------- Titles --------------------

export interface TitleGenerationInput {
  product: string
  category?: string
  brand?: string
  model?: string
  characteristics?: string
  material?: string
  color?: string
  targetAudience?: string
  platform: Marketplace
  keywords?: string
}

export interface GeneratedTitleOption {
  text: string
  characterCount: number
  seoScore: number
  keywordScore: number
  clarityScore: number
  conversionScore: number
  keywords: string[]
}

export interface TitleGenerationResult {
  titles: GeneratedTitleOption[]
  recommendedTitle: string
}

// -------------------- Descriptions --------------------

export interface DescriptionGenerationInput {
  product: string
  characteristics?: string
  material?: string
  dimensions?: string
  color?: string
  model?: string
  packageContents?: string
  compatibility?: string
  differentiators?: string
  platform: Marketplace
}

export interface DescriptionGenerationResult {
  mainDescription: string
  benefits: string[]
  features: string[]
  specifications: string[]
  packageContents: string[]
  importantInfo: string[]
  faq: { question: string; answer: string }[]
}

// -------------------- Listing Optimizer --------------------

export interface ListingAnalysisInput {
  title?: string
  description?: string
  characteristics?: string
  url?: string
  marketplace: Marketplace
}

export interface ListingAnalysisResult {
  overallScore: number
  titleScore: number
  descriptionScore: number
  seoScore: number
  keywordScore: number
  clarityScore: number
  conversionScore: number
  strengths: string[]
  issues: string[]
  opportunities: string[]
  recommendations: string[]
  optimizedTitle?: string
  optimizedDescription?: string
}

// -------------------- Marketplace (mock/real) --------------------

export interface MarketplaceProduct {
  id: string
  externalId?: string
  marketplace: Marketplace
  title: string
  price: number
  originalPrice?: number
  currency: string
  rating?: number
  reviewsCount?: number
  salesCount?: number
  sellerName?: string
  sellerId?: string
  category?: string
  imageUrl?: string
  permalink?: string
  isMock: boolean
}

export interface Seller {
  id: string
  name: string
  reputation?: string
  salesCount?: number
  isMock: boolean
}

// -------------------- Trends --------------------

export type TrendClassification = 'EM_ALTA' | 'ESTAVEL' | 'EM_QUEDA'

export interface TrendPoint {
  date: string
  value: number
}

export interface TrendResult {
  keyword: string
  region: string
  classification: TrendClassification
  growthPct: number
  seasonality: string
  relatedTerms: string[]
  series: TrendPoint[]
  provider: string
  isMock: boolean
}

// -------------------- Keywords --------------------

export interface KeywordResult {
  keyword: string
  volume: number | null // null = "Volume de pesquisa não disponível"
  trend: TrendClassification | null
  competition: 'baixa' | 'media' | 'alta' | null
  opportunityScore: number | null
  isMock: boolean
}

// -------------------- Pricing --------------------

export interface ProfitCalculationInput {
  costPrice: number
  salePrice: number
  commissionPct: number
  shippingCost: number
  packagingCost: number
  taxPct: number
  otherCosts: number
}

export interface ProfitCalculationResult {
  revenue: number
  totalCosts: number
  profit: number
  marginPct: number
  roiPct: number
  breakEvenUnits: number
  scenarios: {
    conservador: ProfitScenario
    realista: ProfitScenario
    otimista: ProfitScenario
  }
}

export interface ProfitScenario {
  salePrice: number
  profit: number
  marginPct: number
}

export interface PriceRecommendation {
  minPrice: number
  competitivePrice: number
  recommendedPrice: number
  premiumPrice: number
  basedOnCompetitors: boolean
  disclaimer: string
}

// -------------------- Opportunity Score --------------------

export interface OpportunityScoreInput {
  demandScore: number // 0-100
  trendScore: number // 0-100
  competitionScore: number // 0-100 (quanto maior, menor a concorrência = melhor)
  marginScore: number // 0-100
  differentiationScore: number // 0-100
}

export interface OpportunityScoreResult extends OpportunityScoreInput {
  opportunityScore: number
  disclaimer: string
}

// -------------------- API envelope --------------------

export interface ApiSuccess<T> {
  ok: true
  data: T
}

export interface ApiError {
  ok: false
  error: string
  code?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError
