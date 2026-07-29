import { useCallback, useEffect, useRef, useState } from 'react'

export interface CANMessage {
  timestamp: number
  id: string
  data: string
  dlc: number
  is_extended_id: boolean
}

export const MAX_DISPLAY = 100000

export function processCANMessage(
  messages: CANMessage[],
  newMessage: CANMessage,
  isFrozen: boolean,
  maxSize: number = MAX_DISPLAY
): CANMessage[] {
  if (isFrozen) return messages
  if (maxSize <= 0) return []
  if (messages.length < maxSize) return [...messages, newMessage]

  const next = [...messages]
  next.shift()
  next.push(newMessage)
  return next
}

export function useCANWebSocket() {
  const [messages, setMessages] = useState<CANMessage[]>([])
  const [isFrozen, setIsFrozen] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const isFrozenRef = useRef(false)
  const wsRef = useRef<WebSocket | null>(null)

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/can`)
    wsRef.current = ws

    ws.onopen = () => setIsConnected(true)
    ws.onclose = () => {
      // wsRef.current가 이 ws인 경우에만 null 처리 (StrictMode 이중 마운트 경쟁 조건 방지)
      if (wsRef.current === ws) { setIsConnected(false); wsRef.current = null }
    }
    ws.onerror = () => { if (wsRef.current === ws) setIsConnected(false) }
    ws.onmessage = (event) => {
      if (isFrozenRef.current) return
      const msg = JSON.parse(event.data) as CANMessage
      setMessages((prev) => processCANMessage(prev, msg, false))
    }

    return () => ws.close()
  }, [])

  const toggleFreeze = () => {
    const wasFreezed = isFrozenRef.current
    isFrozenRef.current = !wasFreezed
    setIsFrozen(!wasFreezed)
    if (wasFreezed) {
      setMessages([])
    }
  }

  const sendControl = useCallback((msg: object) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg))
    }
  }, [])

  return { messages, isFrozen, isConnected, toggleFreeze, sendControl }
}
