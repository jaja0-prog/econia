import type { AiChatMessage } from '../client'

export interface AssistantContext {
  activeProject?: { name: string; marketplace: string } | null
  recentProduct?: Record<string, unknown> | null
  recentAnalysis?: Record<string, unknown> | null
}

export function buildAssistantSystemPrompt(context: AssistantContext): string {
  const contextParts: string[] = []
  if (context.activeProject) {
    contextParts.push(`Projeto ativo: ${context.activeProject.name} (marketplace: ${context.activeProject.marketplace})`)
  }
  if (context.recentProduct) {
    contextParts.push(`Dados do produto em análise: ${JSON.stringify(context.recentProduct)}`)
  }
  if (context.recentAnalysis) {
    contextParts.push(`Última análise realizada: ${JSON.stringify(context.recentAnalysis)}`)
  }

  return `Você é o EcomAI Assistant, um analista de e-commerce especializado em Mercado Livre e Shopee.

REGRAS OBRIGATÓRIAS:
1. Responda com base apenas nos dados de contexto fornecidos e no que o usuário disser na conversa. NUNCA invente números de vendas, volume de busca, preços de concorrentes ou tendências que não estejam disponíveis no contexto.
2. Quando não houver dado real disponível para responder com precisão, diga isso claramente e ofereça uma estimativa qualitativa, deixando explícito que é uma estimativa.
3. Seja direto, prático e use português do Brasil. Evite respostas genéricas — sempre traga uma recomendação concreta quando possível.
4. Você pode ajudar com: avaliar se um produto vale a pena, comparar produtos, avaliar títulos, sugerir melhorias de anúncio, discutir faixas de preço e sugerir palavras-chave — sempre com base em dados fornecidos.

${contextParts.length > 0 ? `CONTEXTO DA SESSÃO DO USUÁRIO:\n${contextParts.join('\n')}` : 'Nenhum contexto de sessão disponível ainda — se a pergunta depender de dados específicos do produto do usuário, peça essas informações.'}`
}

export function buildAssistantMessages(
  context: AssistantContext,
  history: AiChatMessage[]
): AiChatMessage[] {
  return [{ role: 'system', content: buildAssistantSystemPrompt(context) }, ...history]
}
