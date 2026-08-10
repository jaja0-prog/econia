// ============================================================================
// Cliente de IA — camada única de acesso ao modelo de linguagem.
// Nenhum outro módulo deve chamar a API de IA diretamente (seção 2 e 37).
// Usa API compatível com OpenAI (fetch nativo, sem SDK — evita dependência
// pesada dentro do bundle de Cloudflare Workers).
// ============================================================================

export interface AiChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface AiCompletionOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  jsonMode?: boolean
}

export interface AiEnv {
  OPENAI_API_KEY?: string
  OPENAI_BASE_URL?: string
}

const DEFAULT_MODEL = 'gpt-5-mini'
const FALLBACK_MODEL = 'gpt-5'

export class AiConfigError extends Error {}
export class AiRequestError extends Error {
  constructor(message: string, public status?: number) {
    super(message)
  }
}

/**
 * Chama o modelo de IA e retorna o texto da resposta.
 * Lança AiConfigError se as credenciais não estiverem configuradas —
 * o chamador deve tratar isso e nunca simular uma resposta de IA falsa.
 */
export async function completeChat(
  env: AiEnv,
  messages: AiChatMessage[],
  options: AiCompletionOptions = {}
): Promise<string> {
  const apiKey = env.OPENAI_API_KEY
  const baseUrl = env.OPENAI_BASE_URL

  if (!apiKey || !baseUrl) {
    throw new AiConfigError(
      'Credenciais de IA não configuradas (OPENAI_API_KEY / OPENAI_BASE_URL). Configure as variáveis de ambiente para habilitar a geração por IA.'
    )
  }

  const model = options.model || DEFAULT_MODEL
  const body: Record<string, unknown> = {
    model,
    messages,
  }
  if (options.temperature !== undefined) body.temperature = options.temperature
  if (options.maxTokens !== undefined) body.max_completion_tokens = options.maxTokens
  if (options.jsonMode) body.response_format = { type: 'json_object' }

  const doRequest = async (useModel: string) => {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ ...body, model: useModel }),
    })
    return res
  }

  let res = await doRequest(model)

  // Fallback simples caso o modelo primário não esteja disponível
  if (!res.ok && model !== FALLBACK_MODEL) {
    const errText = await res.text().catch(() => '')
    console.error(`Falha na chamada de IA com modelo ${model}: ${res.status} ${errText}`)
    res = await doRequest(FALLBACK_MODEL)
  }

  if (!res.ok) {
    const errText = await res.text().catch(() => '')
    throw new AiRequestError(`Falha na chamada de IA: ${res.status} ${errText}`, res.status)
  }

  const json = (await res.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const content = json.choices?.[0]?.message?.content
  if (!content) {
    throw new AiRequestError('Resposta de IA vazia ou em formato inesperado')
  }
  return content
}

/**
 * Extrai e faz parse de JSON de uma resposta de IA, tentando reparar
 * problemas comuns (blocos de markdown, texto antes/depois do JSON).
 * Nunca deve quebrar a interface — se falhar, lança erro tratável.
 */
export function parseAiJson<T>(raw: string): T {
  let text = raw.trim()

  // Remove blocos de código markdown ```json ... ```
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlockMatch) {
    text = codeBlockMatch[1].trim()
  }

  try {
    return JSON.parse(text) as T
  } catch {
    // Tenta localizar o primeiro { e o último } como reparo
    const start = text.indexOf('{')
    const end = text.lastIndexOf('}')
    if (start !== -1 && end !== -1 && end > start) {
      const candidate = text.slice(start, end + 1)
      try {
        return JSON.parse(candidate) as T
      } catch {
        // segue para o erro abaixo
      }
    }
    throw new AiRequestError('Não foi possível interpretar a resposta da IA como JSON válido')
  }
}

/**
 * Executa uma chamada de IA esperando JSON estruturado, com uma tentativa
 * de retry automático caso o parse falhe na primeira vez (seção 36).
 */
export async function completeJson<T>(
  env: AiEnv,
  messages: AiChatMessage[],
  options: AiCompletionOptions = {}
): Promise<T> {
  const opts = { ...options, jsonMode: true }
  const raw = await completeChat(env, messages, opts)
  try {
    return parseAiJson<T>(raw)
  } catch (firstError) {
    // Retry único: pede explicitamente para corrigir o formato
    const retryMessages: AiChatMessage[] = [
      ...messages,
      { role: 'assistant', content: raw },
      {
        role: 'user',
        content:
          'A resposta anterior não estava em JSON válido. Responda novamente APENAS com um objeto JSON válido, sem comentários e sem markdown.',
      },
    ]
    const retryRaw = await completeChat(env, retryMessages, opts)
    return parseAiJson<T>(retryRaw)
  }
}
