import { canBus } from './canBus'

export async function sendSingleShot(id: number, data: number[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 150))
  const idHex = id.toString(16).toUpperCase().padStart(3, '0')
  const dataHex = data.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
  canBus.pushMessage(idHex, dataHex, data.length)
}
