import { useState } from 'react'
import { startRecording, stopRecording } from '../api/canApi'

type ViewMode = 'raw' | 'group'

interface Props {
  isConnected: boolean
  isFrozen: boolean
  onToggleFreeze: () => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

export function RecordingControls({ isConnected, isFrozen, onToggleFreeze, viewMode, onViewModeChange }: Props) {
  const [isRecording, setIsRecording] = useState(false)

  const handleRecord = async () => {
    await startRecording()
    setIsRecording(true)
  }

  const handleStop = async () => {
    await stopRecording()
    setIsRecording(false)
  }

  return (
    <div className="flex-none h-[58px] flex items-center justify-between gap-4 px-5 bg-[var(--card)] border-b border-[var(--border)] z-[4]">
      {/* Left: connection status + recording */}
      <div className="flex items-center gap-3">
        <div className={`flex items-center gap-[7px] px-3 py-[7px] rounded-[9px] border border-[var(--border2)] bg-[var(--card2)] text-[12.5px] font-semibold ${isConnected ? 'text-[var(--green)]' : 'text-[var(--tx3)]'}`}>
          <span className={`w-2 h-2 rounded-full inline-block ${isConnected ? 'bg-[var(--green)]' : 'bg-[var(--border2)]'}`} />
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>

        <div className="w-px h-6 bg-[var(--border)]" />

        {isRecording ? (
          <div className="flex items-center gap-[9px]">
            <div className="flex items-center gap-[7px] px-[13px] py-2 rounded-[9px] bg-[var(--redbg)] text-[var(--red)] text-[12.5px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--red)] inline-block animate-rec-pulse" />
              Recording
            </div>
            <button
              onClick={handleStop}
              className="flex items-center gap-[6px] px-[14px] py-2 rounded-[9px] border border-[var(--border2)] bg-[var(--card)] text-[var(--tx)] text-[12.5px] font-semibold cursor-pointer"
            >
              ■ Stop &amp; Save CSV
            </button>
          </div>
        ) : (
          <button
            onClick={handleRecord}
            disabled={!isConnected}
            className={`flex items-center gap-2 px-[15px] py-2 rounded-[9px] border-none bg-[var(--accent)] text-white text-[12.5px] font-semibold shadow-[0_2px_6px_rgba(91,115,232,.3)] ${isConnected ? 'cursor-pointer opacity-100' : 'cursor-not-allowed opacity-40'}`}
          >
            <span className="w-[9px] h-[9px] rounded-full bg-white inline-block" />
            Record
          </button>
        )}
      </div>

      {/* Right: view toggle + freeze */}
      <div className="flex items-center gap-3">
        <div className="flex p-[3px] gap-[2px] bg-[var(--card2)] rounded-[9px] border border-[var(--border)]">
          {(['group', 'raw'] as const).map((mode) => {
            const active = viewMode === mode
            return (
              <button
                key={mode}
                onClick={() => onViewModeChange(mode)}
                className={`px-[14px] py-[6px] rounded-[7px] border-none text-[12.5px] font-semibold cursor-pointer transition-all duration-150 ${active ? 'bg-[var(--accent)] text-white' : 'bg-transparent text-[var(--tx2)]'}`}
              >
                {mode === 'group' ? 'Group View' : 'Raw Trace'}
              </button>
            )
          })}
        </div>

        <button
          onClick={onToggleFreeze}
          disabled={!isConnected}
          className={`px-[15px] py-[7px] rounded-[9px] border border-[var(--border2)] text-[12.5px] font-semibold transition-colors duration-150 ${isConnected ? 'cursor-pointer opacity-100' : 'cursor-not-allowed opacity-40'} ${isFrozen ? 'bg-[var(--amberbg)] text-[var(--amber)]' : 'bg-[var(--card)] text-[var(--tx2)]'}`}
        >
          {isFrozen ? '❄ Frozen' : 'Freeze'}
        </button>
      </div>
    </div>
  )
}
