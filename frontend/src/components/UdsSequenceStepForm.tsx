import { useState } from 'react'
import type { ServiceKey } from '../hooks/useUDSSequence'

const SERVICE_LABELS: Record<ServiceKey, string> = {
  DiagnosticSessionControl: 'DiagnosticSessionControl (0x10)',
  ECUReset: 'ECUReset (0x11)',
  ReadDataByIdentifier: 'ReadDataByIdentifier (0x22)',
  RoutineControl: 'RoutineControl (0x31)',
}

const DSC_SESSIONS = [
  { value: 1, label: '1 — Default' },
  { value: 2, label: '2 — Programming' },
  { value: 3, label: '3 — Extended' },
]

const RESET_TYPES = [
  { value: 1, label: '1 — Hard Reset' },
  { value: 2, label: '2 — Key Off/On' },
  { value: 3, label: '3 — Soft Reset' },
]

const RC_SUBFUNCTIONS = [
  { value: 1, label: '1 — Start' },
  { value: 2, label: '2 — Stop' },
  { value: 3, label: '3 — Request Results' },
]

interface Props {
  onAdd: (service: ServiceKey, params: Record<string, unknown>, delay_ms: number) => void
}

const inputCls = 'w-full font-mono text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] px-[9px] py-[7px] outline-none'
const selectCls = 'w-full appearance-none text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] pl-[9px] pr-[34px] py-[7px] outline-none cursor-pointer'
const selectChevronCls = 'pointer-events-none absolute right-[13px] top-1/2 w-[7px] h-[7px] -translate-y-[65%] rotate-45 border-r border-b border-[var(--tx3)]'
const labelTextCls = 'text-[11px] text-[var(--tx2)] font-semibold'

function SelectChevron() {
  return <span aria-hidden="true" data-testid="select-chevron" className={selectChevronCls} />
}

export function UdsSequenceStepForm({ onAdd }: Props) {
  const [service, setService] = useState<ServiceKey>('DiagnosticSessionControl')
  const [sessionType, setSessionType] = useState(3)
  const [resetType, setResetType] = useState(1)
  const [did, setDid] = useState('F190')
  const [rcSubf, setRcSubf] = useState(1)
  const [rcRid, setRcRid] = useState('0001')
  const [delayMs, setDelayMs] = useState('500')

  const buildParams = (): Record<string, unknown> | null => {
    switch (service) {
      case 'DiagnosticSessionControl': return { session_type: sessionType }
      case 'ECUReset': return { reset_type: resetType }
      case 'ReadDataByIdentifier': {
        const didVal = parseInt(did, 16)
        if (isNaN(didVal) || did.trim() === '') return null
        return { did: didVal }
      }
      case 'RoutineControl': {
        const ridVal = parseInt(rcRid, 16)
        if (isNaN(ridVal) || rcRid.trim() === '') return null
        return { subfunction: rcSubf, routine_id: ridVal }
      }
    }
  }

  const params = buildParams()
  const parsedDelay = parseInt(delayMs, 10)
  const isDelayInvalid = delayMs.trim() === '' || isNaN(parsedDelay) || parsedDelay < 0
  const isDisabled = params === null || isDelayInvalid

  const handleAdd = () => {
    if (!params || isDelayInvalid) return
    onAdd(service, params, parsedDelay)
  }

  return (
    <div data-testid="add-step-card" className="bg-[var(--card3)] border border-[var(--border)] rounded-xl p-[15px] flex flex-col gap-3">
      <label className="flex flex-col gap-[6px]">
        <span className={labelTextCls}>Service</span>
        <span className="relative">
          <select value={service} onChange={(e) => setService(e.target.value as ServiceKey)} data-testid="service-select" className={selectCls}>
            {(Object.keys(SERVICE_LABELS) as ServiceKey[]).map((s) => (
              <option key={s} value={s}>{SERVICE_LABELS[s]}</option>
            ))}
          </select>
          <SelectChevron />
        </span>
      </label>

      {service === 'DiagnosticSessionControl' && (
        <label className="flex flex-col gap-[6px]">
          <span className={labelTextCls}>Session Type</span>
          <span className="relative">
            <select value={sessionType} onChange={(e) => setSessionType(Number(e.target.value))} className={selectCls}>
              {DSC_SESSIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <SelectChevron />
          </span>
        </label>
      )}
      {service === 'ECUReset' && (
        <label className="flex flex-col gap-[6px]">
          <span className={labelTextCls}>Reset Type</span>
          <span className="relative">
            <select value={resetType} onChange={(e) => setResetType(Number(e.target.value))} className={selectCls}>
              {RESET_TYPES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <SelectChevron />
          </span>
        </label>
      )}
      {service === 'ReadDataByIdentifier' && (
        <label className="flex flex-col gap-[6px]">
          <span className={labelTextCls}>DID (hex)</span>
          <input value={did} onChange={(e) => setDid(e.target.value.toUpperCase())} placeholder="F190" className={inputCls} />
        </label>
      )}
      {service === 'RoutineControl' && (
        <>
          <label className="flex flex-col gap-[6px]">
            <span className={labelTextCls}>Subfunction</span>
            <span className="relative">
              <select value={rcSubf} onChange={(e) => setRcSubf(Number(e.target.value))} className={selectCls}>
                {RC_SUBFUNCTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
              <SelectChevron />
            </span>
          </label>
          <label className="flex flex-col gap-[6px]">
            <span className={labelTextCls}>Routine ID (hex)</span>
            <input value={rcRid} onChange={(e) => setRcRid(e.target.value.toUpperCase())} placeholder="0001" className={inputCls} />
          </label>
        </>
      )}

      <label className="flex flex-col gap-[6px]">
        <span className={labelTextCls}>Delay after step (ms)</span>
        <input
          type="text"
          value={delayMs}
          onChange={(e) => setDelayMs(e.target.value)}
          data-testid="delay-input"
          data-invalid={isDelayInvalid || undefined}
          className={`${inputCls} ${isDelayInvalid ? 'border-[var(--red)]' : 'border-[var(--border2)]'}`}
        />
        {isDelayInvalid && (
          <span className="text-[10.5px] text-[var(--red)]">0 이상의 숫자를 입력하세요</span>
        )}
      </label>

      <button
        onClick={handleAdd}
        disabled={isDisabled}
        className={`p-[10px] rounded-[9px] border border-transparent text-[12.5px] font-semibold ${isDisabled ? 'bg-[var(--card2)] text-[var(--tx3)] cursor-not-allowed' : 'bg-[var(--accentbg)] text-[var(--accent)] cursor-pointer'}`}
      >
        + Add Step
      </button>
    </div>
  )
}
