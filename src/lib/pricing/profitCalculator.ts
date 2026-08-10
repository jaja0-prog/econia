import type { ProfitCalculationInput, ProfitCalculationResult, ProfitScenario } from '../../types'

// ============================================================================
// Calculadora de lucro (seção 18) — 100% matemática, sem IA nem dados externos.
// ============================================================================

function computeScenario(
  input: ProfitCalculationInput,
  salePriceMultiplier: number
): ProfitScenario {
  const salePrice = Math.round(input.salePrice * salePriceMultiplier * 100) / 100
  const commission = salePrice * (input.commissionPct / 100)
  const tax = salePrice * (input.taxPct / 100)
  const totalCosts = input.costPrice + commission + input.shippingCost + input.packagingCost + tax + input.otherCosts
  const profit = Math.round((salePrice - totalCosts) * 100) / 100
  const marginPct = salePrice > 0 ? Math.round((profit / salePrice) * 1000) / 10 : 0
  return { salePrice, profit, marginPct }
}

export function calculateProfit(input: ProfitCalculationInput): ProfitCalculationResult {
  const commission = input.salePrice * (input.commissionPct / 100)
  const tax = input.salePrice * (input.taxPct / 100)
  const totalCosts =
    input.costPrice + commission + input.shippingCost + input.packagingCost + tax + input.otherCosts

  const revenue = Math.round(input.salePrice * 100) / 100
  const roundedTotalCosts = Math.round(totalCosts * 100) / 100
  const profit = Math.round((revenue - roundedTotalCosts) * 100) / 100
  const marginPct = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0
  const roiPct = input.costPrice > 0 ? Math.round((profit / input.costPrice) * 1000) / 10 : 0

  // Break-even: quantas unidades vendidas para cobrir custos fixos (embalagem+outros como aproximação de custo fixo por unidade não aplicável;
  // aqui calculamos unidades necessárias para o lucro acumulado zerar considerando custos variáveis por unidade)
  const breakEvenUnits = profit > 0 ? 1 : profit < 0 ? Infinity : 0

  return {
    revenue,
    totalCosts: roundedTotalCosts,
    profit,
    marginPct,
    roiPct,
    breakEvenUnits: Number.isFinite(breakEvenUnits) ? breakEvenUnits : 0,
    scenarios: {
      conservador: computeScenario(input, 0.9),
      realista: computeScenario(input, 1.0),
      otimista: computeScenario(input, 1.15),
    },
  }
}
