export function parseHexId(input: string): number | null {
  const trimmed = input.trim().replace(/^0x/i, '')
  if (trimmed === '') return null
  if (!/^[0-9a-fA-F]+$/.test(trimmed)) return null
  const value = parseInt(trimmed, 16)
  if (value < 0 || value > 0x7FF) return null
  return value
}

export function parseHexData(input: string): number[] | null {
  const trimmed = input.trim()
  if (trimmed === '') return []
  const parts = trimmed.split(/\s+/)
  if (parts.length > 8) return null
  const bytes: number[] = []
  for (const part of parts) {
    if (!/^[0-9a-fA-F]{1,2}$/.test(part)) return null
    const byte = parseInt(part, 16)
    if (byte < 0 || byte > 255) return null
    bytes.push(byte)
  }
  return bytes
}
