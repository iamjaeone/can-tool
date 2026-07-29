import { useState } from 'react'
import { useUDSRequest } from '../hooks/useUDSRequest'
import { UdsSequencePanel } from './UdsSequencePanel'

type ServiceKey = 'DiagnosticSessionControl' | 'ECUReset' | 'ReadDataByIdentifier' | 'RoutineControl'
type UdsSubTab = 'single' | 'sequence'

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

const inputCls = 'w-full font-mono text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] px-[9px] py-[7px] outline-none'
const selectCls = 'w-full appearance-none text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] pl-[9px] pr-[34px] py-[7px] outline-none cursor-pointer'
const selectChevronCls = 'pointer-events-none absolute right-[13px] top-1/2 w-[7px] h-[7px] -translate-y-[65%] rotate-45 border-r border-b border-[var(--tx3)]'
const labelTextCls = 'text-[11px] text-[var(--tx2)] font-semibold'
const sectionLabel = 'text-[11px] font-bold tracking-[0.05em] uppercase text-[var(--tx3)] mb-[9px]'

function SelectChevron() {
  return <span aria-hidden="true" data-testid="select-chevron" className={selectChevronCls} />
}

function SingleRequestTab() {
  const { status, result, sendRequest } = useUDSRequest()

  const [service, setService] = useState<ServiceKey>('DiagnosticSessionControl')
  const [sessionType, setSessionType] = useState(3)
  const [resetType, setResetType] = useState(1)
  const [did, setDid] = useState('F190')
  const [rcSubf, setRcSubf] = useState(1)
  const [rcRid, setRcRid] = useState('0001')
  const [reqId, setReqId] = useState('7DF')
  const [resId, setResId] = useState('7E8')

  const buildParams = (): Record<string, unknown> | null => {
    switch (service) {
      case 'DiagnosticSessionControl': return { session_type: sessionType }
      case 'ECUReset': return { reset_type: resetType }
      case 'ReadDataByIdentifier': {
        const didVal = parseInt(did, 16)
        if (isNaN(didVal)) return null
        return { did: didVal }
      }
      case 'RoutineControl': {
        const ridVal = parseInt(rcRid, 16)
        if (isNaN(ridVal)) return null
        return { subfunction: rcSubf, routine_id: ridVal }
      }
    }
  }

  const handleSend = () => {
    const params = buildParams()
    if (!params) return
    const reqIdNum = parseInt(reqId, 16)
    const resIdNum = parseInt(resId, 16)
    if (isNaN(reqIdNum) || isNaN(resIdNum)) return
    sendRequest({ service, params, request_id: reqIdNum, response_id: resIdNum })
  }

  const isLoading = status === 'loading'

  return (
    <div className="flex gap-4 items-stretch min-h-full px-5 py-4">
      {/* Service Builder */}
      <div className="flex-[1.1_1_0] flex flex-col min-w-0">
        <div className={sectionLabel}>Service Builder</div>
        <div className="bg-[var(--card3)] border border-[var(--border)] rounded-xl p-[15px] flex flex-col gap-3">
          <label className="flex flex-col gap-[6px]">
            <span className={labelTextCls}>Service</span>
            <span className="relative">
              <select value={service} onChange={(e) => setService(e.target.value as ServiceKey)} className={selectCls}>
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
            <div className="flex gap-[10px]">
              <label className="flex-1 flex flex-col gap-[6px]">
                <span className={labelTextCls}>Subfunction</span>
                <span className="relative">
                  <select value={rcSubf} onChange={(e) => setRcSubf(Number(e.target.value))} className={selectCls}>
                    {RC_SUBFUNCTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                  <SelectChevron />
                </span>
              </label>
              <label className="flex-1 flex flex-col gap-[6px]">
                <span className={labelTextCls}>Routine ID (hex)</span>
                <input value={rcRid} onChange={(e) => setRcRid(e.target.value.toUpperCase())} placeholder="0001" className={inputCls} />
              </label>
            </div>
          )}

          <div className="flex gap-[10px]">
            <label className="flex-1 flex flex-col gap-[6px]">
              <span className={labelTextCls}>Req ID</span>
              <input value={reqId} onChange={(e) => setReqId(e.target.value.toUpperCase())} className={inputCls} />
            </label>
            <label className="flex-1 flex flex-col gap-[6px]">
              <span className={labelTextCls}>Res ID</span>
              <input value={resId} onChange={(e) => setResId(e.target.value.toUpperCase())} className={inputCls} />
            </label>
          </div>

          <button
            onClick={handleSend}
            disabled={isLoading}
            className={`px-[9px] py-[7px] rounded-[7px] border-none bg-[var(--accent)] text-white text-[12px] font-semibold shadow-[0_2px_6px_rgba(91,115,232,.3)] ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            {isLoading ? 'Sending...' : 'Send Request'}
          </button>
        </div>
      </div>

      {/* Response */}
      <div className="flex-[1_1_0] flex flex-col min-w-0">
        <div className={sectionLabel}>Response</div>
        <div className="flex-1 bg-[var(--card3)] border border-[var(--border)] rounded-xl p-4 flex flex-col">
          {status === 'idle' && (
            <div className="flex-1 flex items-center justify-center text-[var(--tx3)] text-[12.5px]">
              Send a request to see the response.
            </div>
          )}
          {status === 'loading' && (
            <div className="flex-1 flex flex-col items-center justify-center gap-[11px] text-[var(--tx2)]">
              <div className="w-[26px] h-[26px] rounded-full border-[3px] border-[var(--border2)] border-t-[var(--accent)] animate-spin-fast" />
              <span className="text-[12.5px]">Waiting for response...</span>
            </div>
          )}
          {(status === 'success' || status === 'error') && result && (
            <div className="flex flex-col gap-2">
              {result.success ? (
                <span className="text-[13px] font-bold text-[var(--green)]">● Positive</span>
              ) : result.error === 'timeout' ? (
                <span className="text-[13px] font-bold text-[var(--amber)]">⏱ Timeout</span>
              ) : (
                <span className="text-[13px] font-bold text-[var(--red)]">✕ Negative</span>
              )}
              <span className="text-[11.5px] text-[var(--tx3)]">{result.service}</span>
              {result.raw_response && (
                <div>
                  <span className="text-[11.5px] text-[var(--tx3)]">Raw: </span>
                  <span className="font-mono text-[12.5px] text-[var(--tx)]">{result.raw_response}</span>
                </div>
              )}
              {result.nrc_code !== undefined && result.nrc_code !== null && (
                <div className="font-mono text-[12px] text-[var(--red)]">
                  NRC 0x{result.nrc_code.toString(16).toUpperCase().padStart(2, '0')} — {result.nrc_name}
                </div>
              )}
              {result.error && result.error !== 'timeout' && (
                <div className="text-[12px] text-[var(--amber)]">{result.error}</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface UdsPanelProps {
  activeSubTab: UdsSubTab
}

export function UdsPanel({ activeSubTab }: UdsPanelProps) {
  return (
    <div className="h-full overflow-hidden">
      <div style={{ display: activeSubTab === 'single' ? 'block' : 'none' }} className="h-full overflow-auto">
        <SingleRequestTab />
      </div>
      <div style={{ display: activeSubTab === 'sequence' ? 'block' : 'none' }} className="h-full overflow-auto">
        <UdsSequencePanel />
      </div>
    </div>
  )
}
