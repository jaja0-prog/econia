// ============================================================================
// Cliente HTTP unificado para a API do EcomAI.
// Sempre envia cookies de sessão (credentials: 'include').
// ============================================================================

export interface ApiSuccess<T> {
  ok: true
  data: T
}
export interface ApiErrorBody {
  ok: false
  error: string
  code?: string
}
export type ApiResponse<T> = ApiSuccess<T> | ApiErrorBody

export class ApiError extends Error {
  code?: string
  status: number
  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  let json: ApiResponse<T> | null = null
  try {
    json = await res.json()
  } catch {
    // resposta sem corpo JSON (ex: erro de rede/gateway)
  }

  if (!res.ok || !json || json.ok === false) {
    const message = json && 'error' in json ? json.error : `Erro ${res.status} ao comunicar com o servidor.`
    const code = json && 'code' in json ? json.code : undefined
    throw new ApiError(message, res.status, code)
  }

  return (json as ApiSuccess<T>).data
}

export const api = {
  get: <T,>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T,>(path: string) => request<T>(path, { method: 'DELETE' }),
}
