export interface CANMessage {
  timestamp: number
  id: string
  data: string
  dlc: number
  is_extended_id: boolean
}

interface BackgroundFrame {
  id: string
  dlc: number
  periodMs: number
  genData: () => string
}

function randomHexBytes(n: number): string {
  return Array.from({ length: n }, () =>
    Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0')
  ).join(' ')
}

const BACKGROUND_FRAMES: BackgroundFrame[] = [
  { id: '0C0', dlc: 8, periodMs: 100, genData: () => randomHexBytes(8) },
  { id: '128', dlc: 4, periodMs: 200, genData: () => randomHexBytes(4) },
  { id: '244', dlc: 8, periodMs: 500, genData: () => randomHexBytes(8) },
  { id: '3B0', dlc: 2, periodMs: 1000, genData: () => randomHexBytes(2) },
]

export function createCanBus() {
  const listeners = new Set<(msg: CANMessage) => void>()
  const cyclicEntries = new Map<number, { data: number[]; periodMs: number }>()
  const cyclicTimers = new Map<number, ReturnType<typeof setInterval>>()
  let recording = false
  let recordedRows: CANMessage[] = []
  let backgroundStarted = false

  function emit(id: string, data: string, dlc: number) {
    const msg: CANMessage = { timestamp: Date.now() / 1000, id, data, dlc, is_extended_id: false }
    if (recording) recordedRows.push(msg)
    listeners.forEach((listener) => listener(msg))
  }

  function ensureBackgroundTraffic() {
    if (backgroundStarted) return
    backgroundStarted = true
    for (const frame of BACKGROUND_FRAMES) {
      const scheduleNext = () => {
        const jitteredPeriod = frame.periodMs * (0.85 + Math.random() * 0.3)
        setTimeout(() => {
          emit(frame.id, frame.genData(), frame.dlc)
          scheduleNext()
        }, jitteredPeriod)
      }
      setTimeout(scheduleNext, Math.random() * frame.periodMs)
    }
  }

  function subscribe(listener: (msg: CANMessage) => void): () => void {
    ensureBackgroundTraffic()
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function pushMessage(id: string, data: string, dlc: number) {
    emit(id, data, dlc)
  }

  function startRecording() {
    recording = true
    recordedRows = []
  }

  function stopRecording(): CANMessage[] {
    recording = false
    return recordedRows
  }

  function cyclicAdd(id: number, data: number[], periodMs: number) {
    cyclicEntries.set(id, { data, periodMs })
  }

  function cyclicStop(id: number) {
    const timer = cyclicTimers.get(id)
    if (!timer) return
    clearInterval(timer)
    cyclicTimers.delete(id)
  }

  function cyclicStart(id: number) {
    if (cyclicTimers.has(id)) return
    const entry = cyclicEntries.get(id)
    if (!entry) return
    const idHex = id.toString(16).toUpperCase().padStart(3, '0')
    const dataHex = entry.data.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
    cyclicTimers.set(id, setInterval(() => emit(idHex, dataHex, entry.data.length), entry.periodMs))
  }

  function cyclicRemove(id: number) {
    cyclicStop(id)
    cyclicEntries.delete(id)
  }

  return { subscribe, pushMessage, startRecording, stopRecording, cyclicAdd, cyclicStart, cyclicStop, cyclicRemove }
}

export const canBus = createCanBus()
