// Geração de IDs — usa crypto.randomUUID (disponível no runtime de Workers)
export function generateId(): string {
  return crypto.randomUUID()
}
