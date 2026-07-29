import { useEffect, useState } from 'react'
import type { UdsSequenceStep } from '../hooks/useUDSSequence'

interface Props {
  steps: UdsSequenceStep[]
  currentAutoIndex: number | null
  autoRunning: boolean
  onSendStep: (id: string) => void
  onRemoveStep: (id: string) => void
  onMoveStep: (id: string, direction: 'up' | 'down') => void
  onUpdateStepDelay: (id: string, delay_ms: number) => void
}

function DelayInput({ stepId, delayMs, autoRunning, onUpdate }: {
  stepId: string; delayMs: number; autoRunning: boolean; onUpdate: (id: string, v: number) => void
}) {
  const [local, setLocal] = useState(String(delayMs))
  useEffect(() => { setLocal(String(delayMs)) }, [delayMs])
  const parsed = parseInt(local, 10)
  const isInvalid = local.trim() === '' || isNaN(parsed) || parsed < 0
  return (
    <div className="flex items-center gap-1 shrink-0">
      <span className="text-[10.5px] text-[var(--tx3)]">delay</span>
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={() => { isInvalid ? setLocal(String(delayMs)) : onUpdate(stepId, parsed) }}
        disabled={autoRunning}
        data-testid={`delay-input-${stepId}`}
        data-invalid={isInvalid || undefined}
        className={`w-[64px] font-mono text-[11px] text-[var(--tx)] bg-[var(--card)] border rounded-[6px] px-[6px] py-[3px] outline-none ${isInvalid ? 'border-[var(--red)]' : 'border-[var(--border2)]'} ${autoRunning ? 'opacity-40' : ''}`}
      />
      <span className="text-[10.5px] text-[var(--tx3)]">ms</span>
    </div>
  )
}

const STATUS_DOT_CLS: Record<UdsSequenceStep['status'], string> = {
  idle: 'bg-[var(--border2)]',
  loading: 'bg-[var(--tx3)] animate-rec-pulse',
  success: 'bg-[var(--green)]',
  error: 'bg-[var(--red)]',
}

function paramsLabel(step: UdsSequenceStep): string {
  const p = step.params
  switch (step.service) {
    case 'DiagnosticSessionControl': return `session=${p.session_type}`
    case 'ECUReset': return `reset=${p.reset_type}`
    case 'ReadDataByIdentifier': return `DID=0x${(p.did as number).toString(16).toUpperCase()}`
    case 'RoutineControl': return `subf=${p.subfunction} rid=0x${(p.routine_id as number).toString(16).toUpperCase()}`
    default: return JSON.stringify(p)
  }
}

function ResultCell({ step }: { step: UdsSequenceStep }) {
  const r = step.result
  if (!r) return null

  const label = r.error === 'timeout'
    ? <span className="text-[12px] font-bold text-[var(--amber)]">Timeout</span>
    : r.success
    ? <span className="text-[12px] font-bold text-[var(--green)]">● Positive</span>
    : <span className="text-[12px] font-bold text-[var(--red)]">✕ Negative</span>

  return (
    <div className="flex flex-col gap-[2px] mt-1" data-testid={`result-${step.id}`}>
      {label}
      {r.raw_response && (
        <span className="font-mono text-[11px] text-[var(--tx2)]">{r.raw_response}</span>
      )}
      {r.nrc_code !== undefined && r.nrc_code !== null && (
        <span className="font-mono text-[11px] text-[var(--red)]">
          NRC 0x{r.nrc_code.toString(16).toUpperCase().padStart(2, '0')}
          {r.nrc_name ? ` — ${r.nrc_name}` : ''}
        </span>
      )}
      {r.error && r.error !== 'timeout' && (
        <span className="text-[11px] text-[var(--amber)]">{r.error}</span>
      )}
    </div>
  )
}

const iconBtnCls = 'w-6 h-6 rounded-[6px] border border-[var(--border2)] bg-[var(--card)] text-[var(--tx2)] cursor-pointer text-[11px] flex items-center justify-center'

export function UdsSequenceStepList({ steps, currentAutoIndex, autoRunning, onSendStep, onRemoveStep, onMoveStep, onUpdateStepDelay }: Props) {
  if (steps.length === 0) {
    return (
      <div className="p-7 text-center text-[var(--tx3)] text-[12.5px]">
        No steps yet. Build a sequence on the left.
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {steps.map((step, idx) => {
        const isActive = currentAutoIndex === idx
        return (
          <div
            key={step.id}
            data-testid={`step-row-${step.id}`}
            className={`grid grid-cols-[26px_1fr_auto] items-start gap-[10px] px-[14px] py-[10px] border-b border-[var(--card2)] ${isActive ? 'bg-[var(--accentbg)]' : 'bg-transparent'}`}
          >
            <span className="font-mono text-[11px] text-[var(--tx3)] pt-[2px]">{idx + 1}</span>
            <div className="flex flex-col gap-[2px] min-w-0">
              <div className="flex items-center gap-[6px]">
                <span
                  data-testid={`status-${step.id}`}
                  className={`w-2 h-2 rounded-full shrink-0 inline-block ${STATUS_DOT_CLS[step.status]}`}
                />
                <span className="text-[12.5px] font-semibold text-[var(--tx)]">{step.service}</span>
                <span className="text-[11.5px] text-[var(--tx3)] font-mono">({paramsLabel(step)})</span>
              </div>
              <ResultCell step={step} />
            </div>
            <div className="flex items-center gap-1">
              <DelayInput stepId={step.id} delayMs={step.delay_ms} autoRunning={autoRunning} onUpdate={onUpdateStepDelay} />
              <button
                onClick={() => onSendStep(step.id)}
                disabled={autoRunning}
                className={`px-[10px] py-1 rounded-[6px] border-none text-[11px] font-semibold ${autoRunning ? 'bg-[var(--card2)] text-[var(--tx3)] cursor-not-allowed' : 'bg-[var(--accent)] text-white cursor-pointer'}`}
              >
                Send
              </button>
              <button onClick={() => onMoveStep(step.id, 'up')} disabled={idx === 0} className={`${iconBtnCls} ${idx === 0 ? 'opacity-30' : ''}`} title="Move up">↑</button>
              <button onClick={() => onMoveStep(step.id, 'down')} disabled={idx === steps.length - 1} className={`${iconBtnCls} ${idx === steps.length - 1 ? 'opacity-30' : ''}`} title="Move down">↓</button>
              <button onClick={() => onRemoveStep(step.id)} className={iconBtnCls} title="Remove">✕</button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
