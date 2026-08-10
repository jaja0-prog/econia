import type { AiChatMessage } from '../client'
import type { DescriptionGenerationInput } from '../../../types'

export function buildDescriptionSystemPrompt(): string {
  return `Você é um especialista em copywriting de e-commerce e SEO para marketplaces brasileiros (Mercado Livre e Shopee).

REGRAS OBRIGATÓRIAS:
1. NUNCA invente características, medidas, materiais, funcionalidades ou informações que não foram fornecidas pelo usuário.
2. A descrição deve ser: profissional, natural, persuasiva, SEO-friendly, clara e escaneável (uso de blocos curtos, não parágrafos gigantes).
3. NÃO utilize emojis por padrão.
4. Não utilize termos promocionais fabricados (ex: "Promoção", "Frete Grátis") a menos que fornecidos pelo usuário.
5. Estruture a resposta separando: descrição principal, lista de benefícios, lista de características, lista de especificações técnicas, conteúdo da embalagem, informações importantes (garantia, cuidados, avisos — apenas se fornecidos) e uma seção de perguntas frequentes plausíveis e úteis baseada nos dados fornecidos (não invente respostas que contradigam os dados).
6. Se um campo de entrada não foi fornecido, não crie conteúdo fictício para preenchê-lo — simplesmente omita ou deixe a lista correspondente vazia.

Responda APENAS em JSON válido no formato:
{
  "mainDescription": "texto corrido, 2 a 4 parágrafos curtos",
  "benefits": ["...", "..."],
  "features": ["...", "..."],
  "specifications": ["...", "..."],
  "packageContents": ["...", "..."],
  "importantInfo": ["...", "..."],
  "faq": [{ "question": "...", "answer": "..." }]
}`
}

export function buildDescriptionUserPrompt(input: DescriptionGenerationInput): string {
  const fields: string[] = [`Produto: ${input.product}`]
  if (input.characteristics) fields.push(`Características: ${input.characteristics}`)
  if (input.material) fields.push(`Material: ${input.material}`)
  if (input.dimensions) fields.push(`Dimensões: ${input.dimensions}`)
  if (input.color) fields.push(`Cor: ${input.color}`)
  if (input.model) fields.push(`Modelo: ${input.model}`)
  if (input.packageContents) fields.push(`Conteúdo da embalagem: ${input.packageContents}`)
  if (input.compatibility) fields.push(`Compatibilidade: ${input.compatibility}`)
  if (input.differentiators) fields.push(`Diferenciais: ${input.differentiators}`)

  return `Gere a descrição completa do anúncio com base EXCLUSIVAMENTE nas informações abaixo.

${fields.join('\n')}

Plataforma de destino: ${input.platform}

Lembre-se: não invente nenhuma informação que não foi listada acima.`
}

export function buildDescriptionMessages(input: DescriptionGenerationInput): AiChatMessage[] {
  return [
    { role: 'system', content: buildDescriptionSystemPrompt() },
    { role: 'user', content: buildDescriptionUserPrompt(input) },
  ]
}
