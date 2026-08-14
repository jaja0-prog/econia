// ============================================================================
// JWT minimalista usando HMAC-SHA256 via Web Crypto API.
// Suficiente para sessões de aplicação (não é para uso como token de terceiros).
// ============================================================================

export interface JwtPayload {
  sub: string // user id
  email: string
  exp: number // unix seconds
  iat: number
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(str: string): Uint8Array {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

export async function signJwt(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  secret: string,
  expiresInSeconds = 60 * 60 * 24 * 7 // 7 dias
): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const fullPayload: JwtPayload = { ...payload, iat: now, exp: now + expiresInSeconds }

  const headerB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(header)))
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(fullPayload)))
  const data = `${headerB64}.${payloadB64}`

  const key = await getKey(secret)
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))
  const signatureB64 = toBase64Url(new Uint8Array(signature))

  return `${data}.${signatureB64}`
}

export async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [headerB64, payloadB64, signatureB64] = parts
  const data = `${headerB64}.${payloadB64}`

  try {
    const key = await getKey(secret)
    const signature = fromBase64Url(signatureB64)
    const valid = await crypto.subtle.verify('HMAC', key, signature as BufferSource, new TextEncoder().encode(data))
    if (!valid) return null

    const payload: JwtPayload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)))
    const now = Math.floor(Date.now() / 1000)
    if (payload.exp < now) return null

    return payload
  } catch {
    return null
  }
}
