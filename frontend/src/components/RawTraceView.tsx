import { useEffect, useMemo, useRef, useState } from 'react'
import type { CANMessage } from '../hooks/useCANWebSocket'

interface Props {
  messages: CANMessage[]
  isFrozen: boolean
}

const gridCols = 'grid-cols-[140px_120px_60px_1fr]'
const rowHeight = 32
const overscan = 8
const fallbackViewportHeight = 480

export function RawTraceView({ messages, isFrozen }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(fallbackViewportHeight)

  useEffect(() => {
    const scrollElement = scrollRef.current
    if (!scrollElement) return

    const updateViewportHeight = () => {
      setViewportHeight(scrollElement.clientHeight || fallbackViewportHeight)
    }

    updateViewportHeight()

    if (!window.ResizeObserver) return
    const resizeObserver = new ResizeObserver(updateViewportHeight)
    resizeObserver.observe(scrollElement)

    return () => resizeObserver.disconnect()
  }, [])

  const visibleRange = useMemo(() => {
    const firstVisible = Math.floor(scrollTop / rowHeight)
    const visibleCount = Math.ceil(viewportHeight / rowHeight)
    const start = Math.max(0, firstVisible - overscan)
    const end = Math.min(messages.length, firstVisible + visibleCount + overscan)

    return { start, end }
  }, [messages.length, scrollTop, viewportHeight])

  const virtualRows = []
  for (let virtualIndex = visibleRange.start; virtualIndex < visibleRange.end; virtualIndex += 1) {
    const msg = messages[messages.length - 1 - virtualIndex]
    if (!msg) continue
    virtualRows.push({ msg, virtualIndex })
  }

  return (
    <div className="h-full min-h-0 flex flex-col">
      {/* Title row */}
      <div className="flex-none flex items-center justify-between mb-3">
        <span className="text-[13px] font-semibold text-[var(--tx2)]">
          Raw Trace <span className="text-[var(--tx3)] font-medium">· newest first</span>
        </span>
        {isFrozen && (
          <span className="inline-flex items-center gap-[6px] px-[11px] py-1 rounded-[7px] bg-[var(--amberbg)] text-[var(--amber)] text-[11px] font-bold tracking-[0.04em]">
            ❄ FROZEN
          </span>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        className="flex-1 min-h-0 overflow-auto bg-[var(--card)] border border-[var(--border)] rounded-[14px] shadow-[0_1px_2px_rgba(16,24,40,.04),0_4px_16px_rgba(16,24,40,.04)]"
      >
        {/* Header */}
        <div className={`grid ${gridCols} sticky top-0 z-[2] bg-[var(--card2)] border-b border-[var(--border)] text-[10.5px] font-bold tracking-[0.05em] uppercase text-[var(--tx3)]`}>
          <div className="px-[14px] py-[11px]">Timestamp</div>
          <div className="px-[14px] py-[11px]">ID</div>
          <div className="px-[14px] py-[11px]">DLC</div>
          <div className="px-[14px] py-[11px]">Data</div>
        </div>
        {/* Rows */}
        <div className="relative" style={{ height: messages.length * rowHeight }}>
          {virtualRows.map(({ msg, virtualIndex }) => (
            <div
              key={`${msg.timestamp}-${messages.length - 1 - virtualIndex}`}
              className={`absolute left-0 right-0 grid ${gridCols} items-center border-b border-[var(--card2)] text-[12.5px] font-mono`}
              style={{ height: rowHeight, transform: `translateY(${virtualIndex * rowHeight}px)` }}
            >
              <div className="px-[14px] py-[7px] text-[var(--tx3)]">{msg.timestamp.toFixed(6)}</div>
              <div className="px-[14px] py-[7px] text-[var(--accent)] font-semibold">{msg.id}</div>
              <div className="px-[14px] py-[7px] text-[var(--tx2)]">{msg.dlc}</div>
              <div className="px-[14px] py-[7px] text-[var(--tx)] tracking-[0.04em]">{msg.data}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
