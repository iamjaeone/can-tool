import { useCallback, useState } from 'react'
import { sendUDSRequest, type UDSRequestParams, type UDSResult } from '../api/udsApi'

export type UDSStatus = 'idle' | 'loading' | 'success' | 'error'

export function useUDSRequest() {
  const [status, setStatus] = useState<UDSStatus>('idle')
  const [result, setResult] = useState<UDSResult | null>(null)

  const sendRequest = useCallback(async (params: UDSRequestParams) => {
    setStatus('loading')
    try {
      const r = await sendUDSRequest(params)
      setResult(r)
      setStatus(r.success ? 'success' : 'error')
    } catch {
      setResult(null)
      setStatus('error')
    }
  }, [])

  return { status, result, sendRequest }
}
