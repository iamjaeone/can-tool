import { buildGroupView } from '../utils/groupView'
import type { CANMessage } from '../hooks/useCANWebSocket'

interface Props {
  messages: CANMessage[]
}

const gridCols = 'grid-cols-[120px_60px_1fr_72px_104px_168px]'

export function GroupView({ messages }: Props) {
  const entries = buildGroupView(messages)

  return (
    <div className="bg-[var(--card)] border border-[var(--border)] rounded-[14px] overflow-hidden shadow-[0_1px_2px_rgba(16,24,40,.04),0_4px_16px_rgba(16,24,40,.04)]">
      {/* Header */}
      <div className={`grid ${gridCols} sticky top-0 z-[2] bg-[var(--card2)] border-b border-[var(--border)] text-[10.5px] font-bold tracking-[0.05em] uppercase text-[var(--tx3)]`}>
        <div className="px-[14px] py-[11px]">ID</div>
        <div className="px-[14px] py-[11px]">DLC</div>
        <div className="px-[14px] py-[11px]">Data</div>
        <div className="px-[14px] py-[11px] text-right">Count</div>
        <div className="px-[14px] py-[11px] text-right">Period (ms)</div>
        <div className="px-[14px] py-[11px]">Last Timestamp</div>
      </div>
      {/* Rows */}
      {entries.map((entry) => (
        <div key={entry.id} className={`grid ${gridCols} items-center border-b border-[var(--card2)] text-[12.5px]`}>
          <div className="px-[14px] py-[9px] font-mono font-semibold text-[var(--accent)]">{entry.id}</div>
          <div className="px-[14px] py-[9px] font-mono text-[var(--tx2)]">{entry.dlc}</div>
          <div className="px-[14px] py-[9px] font-mono text-[var(--tx)] tracking-[0.04em]">{entry.data}</div>
          <div className="px-[14px] py-[9px] font-mono text-[var(--tx2)] text-right">{entry.count}</div>
          <div className="px-[14px] py-[9px] font-mono text-[var(--tx2)] text-right">
            {entry.period !== null ? entry.period.toFixed(1) : '—'}
          </div>
          <div className="px-[14px] py-[9px] font-mono text-[var(--tx3)]">{entry.lastTimestamp.toFixed(6)}</div>
        </div>
      ))}
    </div>
  )
}
