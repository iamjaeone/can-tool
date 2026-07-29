import type { CANMessage } from '../hooks/useCANWebSocket'

export interface GroupEntry {
  id: string
  dlc: number
  data: string
  count: number
  lastTimestamp: number
  period: number | null  // ms between last two receptions, null if only one received
}

export function buildGroupView(messages: CANMessage[]): GroupEntry[] {
  const byId = new Map<string, CANMessage[]>()

  for (const msg of messages) {
    if (!byId.has(msg.id)) byId.set(msg.id, [])
    byId.get(msg.id)!.push(msg)
  }

  return [...byId.entries()]
    .map(([, msgs]) => {
      const latest = msgs[msgs.length - 1]
      const prev = msgs.length >= 2 ? msgs[msgs.length - 2] : null
      return {
        id: latest.id,
        dlc: latest.dlc,
        data: latest.data,
        count: msgs.length,
        lastTimestamp: latest.timestamp,
        period: prev ? (latest.timestamp - prev.timestamp) * 1000 : null,
      }
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}
