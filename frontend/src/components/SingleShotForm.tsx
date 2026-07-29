import { useState } from 'react'
import { parseHexId, parseHexData } from '../utils/canInput'
import { sendSingleShot } from '../api/transmitApi'

const inputCls = 'w-full font-mono text-[12px] text-[var(--tx)] bg-[var(--card)] border border-[var(--border2)] rounded-[7px] px-[9px] py-[7px] outline-none'

export function SingleShotForm() {
  const [idInput, setIdInput] = useState('')
  const [dataInput, setDataInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [flash, setFlash] = useState(false)

  const handleSend = async () => {
    const id = parseHexId(idInput)
    const data = parseHexData(dataInput)

    if (id === null) { setError('ID: 0x000~0x7FF 범위의 16진수 입력'); return }
    if (data === null) { setError('Data: 최대 8바이트, 공백 구분 16진수 (예: AB CD)'); return }

    setError(null)
    setSending(true)
    try {
      await sendSingleShot(id, data)
      setFlash(true)
      setTimeout(() => setFlash(false), 1500)
    } catch (e) {
      setError(String(e))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-[var(--card3)] border border-[var(--border)] rounded-xl p-4 flex flex-col gap-[13px]">
      <label className="flex flex-col gap-[6px]">
        <span className="text-[11px] text-[var(--tx2)] font-semibold">ID</span>
        <input value={idInput} onChange={(e) => setIdInput(e.target.value)} placeholder="0x7DF" className={inputCls} />
      </label>
      <label className="flex flex-col gap-[6px]">
        <span className="text-[11px] text-[var(--tx2)] font-semibold">Data</span>
        <input value={dataInput} onChange={(e) => setDataInput(e.target.value)} placeholder="02 10 03" className={inputCls} />
      </label>
      {error && <span className="text-[11.5px] text-[var(--red)]">{error}</span>}
      <button
        onClick={handleSend}
        disabled={sending}
        className={`mt-[2px] px-[9px] py-[7px] rounded-[7px] border-none bg-[var(--accent)] text-white text-[12px] font-semibold shadow-[0_2px_6px_rgba(91,115,232,.3)] ${sending ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        {sending ? 'Sending...' : 'Send Once'}
      </button>
      {flash && (
        <div className="flex items-center gap-[7px] text-[11.5px] text-[var(--green)] font-semibold">
          ✓ Frame transmitted
        </div>
      )}
    </div>
  )
}
