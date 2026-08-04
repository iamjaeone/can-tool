import { useState } from 'react'
import { useCANWebSocket } from './hooks/useCANWebSocket'
import { RawTraceView } from './components/RawTraceView'
import { GroupView } from './components/GroupView'
import { RecordingControls } from './components/RecordingControls'
import { BottomPanel } from './components/BottomPanel'

type ViewMode = 'raw' | 'group'

function App() {
  const { messages, isFrozen, isConnected, toggleFreeze, sendControl } = useCANWebSocket()
  const [viewMode, setViewMode] = useState<ViewMode>('group')

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg)] text-[var(--tx)]">
      {/* Header */}
      <header className="flex-none h-[54px] flex items-center justify-between px-5 bg-[var(--card)] border-b border-[var(--border)] shadow-[0_1px_2px_rgba(16,24,40,.03)] z-[5]">
        <div className="flex items-center gap-[11px]">
          {/* Logo icon */}
          <div className="w-[30px] h-[30px] rounded-[9px] bg-[linear-gradient(150deg,#6f86ff,#5b73e8)] flex items-end justify-center gap-[2.5px] pb-2 shadow-[0_2px_6px_rgba(91,115,232,.35)]">
            <div className="w-[2.5px] h-[7px] rounded-sm bg-[rgba(255,255,255,.95)]" />
            <div className="w-[2.5px] h-[12px] rounded-sm bg-[rgba(255,255,255,.95)]" />
            <div className="w-[2.5px] h-[9px] rounded-sm bg-[rgba(255,255,255,.7)]" />
          </div>
          <div className="flex flex-col leading-[1.15]">
            <span className="text-[15px] font-bold tracking-[-0.01em] text-[var(--tx)]">CAN Monitor</span>
            <span className="text-[10.5px] text-[var(--tx3)] tracking-[0.04em]">Bus Analyzer &amp; UDS Diagnostics</span>
          </div>
        </div>
        <div className="flex items-center gap-[10px]">
          {import.meta.env.MODE === 'demo' && (
            <div className="px-[10px] py-[5px] rounded-lg bg-[var(--amberbg)] text-[11px] text-[var(--amber)] font-bold tracking-[0.03em]">
              DEMO MODE — 시뮬레이션 데이터
            </div>
          )}
          <div className="flex items-center gap-[6px] px-[11px] py-[5px] rounded-lg bg-[var(--accentbg)] font-mono text-[11px] text-[var(--accent)] font-semibold">
            {messages.length}<span className="font-medium opacity-75">&nbsp;frames</span>
          </div>
        </div>
      </header>

      <RecordingControls
        isConnected={isConnected}
        isFrozen={isFrozen}
        onToggleFreeze={toggleFreeze}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="flex-1 flex flex-col overflow-hidden min-h-0">
        {/* 상단: 모니터링 */}
        <div className="flex-1 overflow-auto min-h-0 px-5 py-[18px]">
          {viewMode === 'group' ? (
            <GroupView messages={messages} />
          ) : (
            <RawTraceView messages={messages} isFrozen={isFrozen} />
          )}
        </div>

        {/* 하단: TX / UDS 탭 패널 */}
        <BottomPanel sendControl={sendControl} />
      </div>
    </div>
  )
}

export default App
