import { useEffect, useRef, useState } from 'react'
import { canBus, type CANMessage } from './canBus'

export type { CANMessage }

const MAX_MESSAGES = 500

export function useCANWebSocket() {
  const [messages, setMessages] = useState<CANMessage[]>([])
  const [isFrozen, setIsFrozen] = useState(false)
  const isFrozenRef = useRef(false)

  useEffect(() => {
    return canBus.subscribe((msg) => {
      if (isFrozenRef.current) return
      setMessages((prev) => (prev.length < MAX_MESSAGES ? [...prev, msg] : [...prev.slice(1), msg]))
    })
  }, [])

  const toggleFreeze = () => {
    const wasFrozen = isFrozenRef.current
    isFrozenRef.current = !wasFrozen
    setIsFrozen(!wasFrozen)
    if (wasFrozen) setMessages([])
  }

  const sendControl = (msg: object) => {
    const m = msg as { action: string; id: number; data?: number[]; period_ms?: number }
    switch (m.action) {
      case 'cyclic_add': canBus.cyclicAdd(m.id, m.data ?? [], m.period_ms ?? 100); break
      case 'cyclic_remove': canBus.cyclicRemove(m.id); break
      case 'cyclic_start': canBus.cyclicStart(m.id); break
      case 'cyclic_stop': canBus.cyclicStop(m.id); break
    }
  }

  return { messages, isFrozen, isConnected: true, toggleFreeze, sendControl }
}
