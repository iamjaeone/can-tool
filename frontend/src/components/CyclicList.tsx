import { useState } from 'react'
import type { CyclicEntry } from '../hooks/useCyclicMessages'
import { parseHexId, parseHexData } from '../utils/canInput'

interface Props {
  messages: CyclicEntry[]
  onAdd: (entry: Omit<CyclicEntry, 'running'>) => void
  onRemove: (id: number) => void
  onStart: (id: number) => void
  onStop: (id: number) => void
}

const cellInputCls = 'w-full font-mono text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] px-[9px] py-[7px] outline-none'
const iconBtnCls = 'w-6 h-6 rounded-[6px] border cursor-pointer text-[11px] flex items-center justify-center'

export function CyclicList({ messages, onAdd, onRemove, onStart, onStop }: Props) {
  const [idInput, setIdInput] = useState('')
  const [dataInput, setDataInput] = useState('')
  const [periodInput, setPeriodInput] = useState('100')
  const [error, setError] = useState<string | null>(null)

  const handleAdd = () => {
    const id = parseHexId(idInput)
    const data = parseHexData(dataInput)
    const period = parseInt(periodInput, 10)

    if (id === null) { setError('ID: 0x000~0x7FF'); return }
    if (data === null) { setError('Data: 최대 8바이트 16진수'); return }
    if (isNaN(period) || period <= 0) { setError('Period: 양의 정수 (ms)'); return }

    setError(null)
    onAdd({
      id,
      idHex: `0x${id.toString(16).toUpperCase().padStart(3, '0')}`,
      data,
      dataHex: data.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' '),
      periodMs: period,
    })
    setIdInput('')
    setDataInput('')
    setPeriodInput('100')
  }

  return (
    <div className="bg-[var(--card3)] border border-[var(--border)] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-[96px_1fr_100px_76px_80px] bg-[var(--card2)] border-b border-[var(--border)] text-[10px] font-bold tracking-[0.04em] uppercase text-[var(--tx3)]">
        <div className="px-3 py-[9px]">ID</div>
        <div className="px-3 py-[9px]">Data</div>
        <div className="px-3 py-[9px]">Period</div>
        <div className="px-3 py-[9px]">Status</div>
        <div className="px-3 py-[9px]" />
      </div>

      {/* Rows */}
      {messages.map((msg) => (
        <div key={msg.id} className="grid grid-cols-[96px_1fr_100px_76px_80px] items-center border-b border-[var(--card2)] text-[12px] font-mono">
          <div className=" px-3 py-2 text-[var(--accent)] font-semibold">{msg.idHex}</div>
          <div className="px-3 py-2 text-[var(--tx)] tracking-[0.03em]">{msg.dataHex || '—'}</div>
          <div className="px-3 py-2 text-[var(--tx2)]">{msg.periodMs}ms</div>
          <div className="px-3 py-2">
            {msg.running ? (
              <span className="inline-flex items-center gap-[5px] text-[10.5px] font-bold text-[var(--green)]">
                <span className="w-[6px] h-[6px] rounded-full bg-[var(--green)] inline-block" />
                RUN
              </span>
            ) : (
              <span className="inline-flex items-center gap-[5px] text-[10.5px] font-bold text-[var(--tx3)]">
                <span className="w-[6px] h-[6px] rounded-full bg-[var(--border2)] inline-block" />
                IDLE
              </span>
            )}
          </div>
          <div className="px-3 py-2 flex items-center gap-1">
            {!msg.running ? (
              <button
                onClick={() => onStart(msg.id)}
                className={`${iconBtnCls} border-[var(--green)] bg-[var(--greenbg)] text-[var(--green)]`}
              >
                ▶
              </button>
            ) : (
              <button
                onClick={() => onStop(msg.id)}
                className={`${iconBtnCls} border-[var(--amber)] bg-[var(--amberbg)] text-[var(--amber)]`}
              >
                ■
              </button>
            )}
            <button
              onClick={() => onRemove(msg.id)}
              title="Remove"
              className={`${iconBtnCls} border-[var(--border2)] bg-[var(--card)] text-[var(--tx3)]`}
            >
              ✕
            </button>
          </div>
        </div>
      ))}

      {/* Add form */}
      <div data-testid="cyclic-add-form" className="grid grid-cols-[96px_1fr_100px_76px_80px] items-start bg-[var(--card2)]">
        <div data-testid="cyclic-id-cell" className="-ml-[9px] px-3 py-2">
          <input value={idInput} onChange={(e) => setIdInput(e.target.value)} placeholder="0x300" className={cellInputCls} />
        </div>
        <div data-testid="cyclic-data-cell" className="-ml-[9px] px-3 py-2">
          <input value={dataInput} onChange={(e) => setDataInput(e.target.value)} placeholder="00 00 00 00" className={cellInputCls} />
        </div>
        <div data-testid="cyclic-period-cell" className="-ml-[9px] px-3 py-2">
          <input type="number" value={periodInput} onChange={(e) => setPeriodInput(e.target.value)} placeholder="100" className={cellInputCls} />
        </div>
        <div data-testid="cyclic-add-action-cell" className="col-span-2 flex flex-col gap-1 px-3 py-2">
          <button
            onClick={handleAdd}
            className="w-full font-sans text-[12px] font-semibold text-[var(--accent)] bg-[var(--accentbg)] border border-transparent rounded-[7px] px-[9px] py-[7px] cursor-pointer"
          >
            + Add
          </button>
          {error && <span className="text-[10.5px] text-[var(--red)]">{error}</span>}
        </div>
      </div>
    </div>
  )
}
