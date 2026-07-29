import { useEffect, useRef, useState } from 'react'
import { TxPanel } from './TxPanel'
import { UdsPanel } from './UdsPanel'

type BottomTab = 'tx' | 'uds'
type UdsSubTab = 'single' | 'sequence'

interface BottomPanelProps {
  sendControl: (msg: object) => void
}

const MIN_HEIGHT = 120
const MAX_HEIGHT = 640

export function BottomPanel({ sendControl }: BottomPanelProps) {
  const [activeTab, setActiveTab] = useState<BottomTab>('tx')
  const [udsSubTab, setUdsSubTab] = useState<UdsSubTab>('single')
  const [panelHeight, setPanelHeight] = useState(280)
  const isDragging = useRef(false)
  const startY = useRef(0)
  const startHeight = useRef(0)

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    startY.current = e.clientY
    startHeight.current = panelHeight
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'row-resize'
    e.preventDefault()
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const delta = startY.current - e.clientY
      setPanelHeight(Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, startHeight.current + delta)))
    }
    const handleMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  const mainTabClass = (tab: BottomTab) => {
    const active = activeTab === tab
    return `px-[18px] h-11 border-0 border-b-2 border-solid bg-transparent text-[13px] font-semibold cursor-pointer transition-colors duration-150 ${active ? 'border-b-[var(--accent)] text-[var(--accent)]' : 'border-b-transparent text-[var(--tx3)]'}`
  }

  const subTabClass = (tab: UdsSubTab) => {
    const active = udsSubTab === tab
    return `px-3 py-[6px] rounded-[7px] border text-[12px] font-semibold cursor-pointer ${active ? 'border-[var(--accent)] bg-[var(--accentbg)] text-[var(--accent)]' : 'border-[var(--border2)] bg-[var(--card)] text-[var(--tx2)]'}`
  }

  return (
    <div style={{ height: panelHeight }} className="flex-none flex flex-col bg-[var(--card)] border-t border-[var(--border)] shadow-[0_-2px_14px_rgba(16,24,40,.05)]">
      {/* Drag handle */}
      <div
        onMouseDown={handleMouseDown}
        className="flex-none h-[9px] cursor-row-resize bg-[var(--card)] border-t border-[var(--border)] flex items-center justify-center"
      >
        <div className="w-[38px] h-[3px] rounded-sm bg-[var(--border2)]" />
      </div>

      {/* Tab bar */}
      <div className="flex-none flex items-center justify-between px-5 border-b border-[var(--border)]">
        <div className="flex">
          <button onClick={() => setActiveTab('tx')} className={mainTabClass('tx')}>CAN TX</button>
          <button onClick={() => setActiveTab('uds')} className={mainTabClass('uds')}>UDS 진단</button>
        </div>
        {activeTab === 'uds' && (
          <div className="flex gap-[6px]">
            <button onClick={() => setUdsSubTab('single')} className={subTabClass('single')}>Single Request</button>
            <button onClick={() => setUdsSubTab('sequence')} className={subTabClass('sequence')}>Sequence</button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 relative">
        <div className={`${activeTab === 'tx' ? '' : 'hidden'} absolute inset-0 overflow-auto`}>
          <TxPanel sendControl={sendControl} />
        </div>
        <div className={`${activeTab === 'uds' ? '' : 'hidden'} absolute inset-0 overflow-auto`}>
          <UdsPanel activeSubTab={udsSubTab} />
        </div>
      </div>
    </div>
  )
}
