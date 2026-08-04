import { canBus, type CANMessage } from './canBus'

function toCsv(rows: CANMessage[]): string {
  const header = 'timestamp,id,data,dlc,is_extended_id'
  const lines = rows.map((r) => `${r.timestamp},${r.id},${r.data},${r.dlc},${r.is_extended_id}`)
  return [header, ...lines].join('\n')
}

export async function startRecording(): Promise<void> {
  canBus.startRecording()
}

export async function stopRecording(): Promise<void> {
  const rows = canBus.stopRecording()
  const blob = new Blob([toCsv(rows)], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'can_log_demo.csv'
  a.click()
  URL.revokeObjectURL(url)
}
