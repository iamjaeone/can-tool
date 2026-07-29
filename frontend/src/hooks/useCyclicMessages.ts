import { useCallback, useEffect, useState } from 'react'
import { fetchCyclicList } from '../api/cyclicApi'

export interface CyclicEntry {
  id: number
  idHex: string
  data: number[]
  dataHex: string
  periodMs: number
  running: boolean
}

export function useCyclicMessages(sendControl: (msg: object) => void) {
  const [messages, setMessages] = useState<CyclicEntry[]>([])

  useEffect(() => {
    fetchCyclicList()
      .then((entries) => {
        if (entries.length > 0) {
          setMessages(
            entries.map((e) => ({
              id: e.id,
              idHex: e.id.toString(16).toUpperCase().padStart(3, '0'),
              data: e.data,
              dataHex: e.data.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '),
              periodMs: e.period_ms,
              running: e.running,
            }))
          )
        }
      })
      .catch(() => {})
  }, [])

  const add = useCallback((entry: Omit<CyclicEntry, 'running'>) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === entry.id)) return prev
      return [...prev, { ...entry, running: false }]
    })
    // state 업데이터 외부에서 side effect 실행 (React 규칙 준수)
    sendControl({ action: 'cyclic_add', id: entry.id, data: entry.data, period_ms: entry.periodMs })
  }, [sendControl])

  const remove = useCallback((id: number) => {
    sendControl({ action: 'cyclic_remove', id })
    setMessages((prev) => prev.filter((m) => m.id !== id))
  }, [sendControl])

  const start = useCallback((id: number) => {
    sendControl({ action: 'cyclic_start', id })
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, running: true } : m))
  }, [sendControl])

  const stop = useCallback((id: number) => {
    sendControl({ action: 'cyclic_stop', id })
    setMessages((prev) => prev.map((m) => m.id === id ? { ...m, running: false } : m))
  }, [sendControl])

  return { messages, add, remove, start, stop }
}
