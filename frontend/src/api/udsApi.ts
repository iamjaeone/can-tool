export interface UDSResult {
  success: boolean
  service: string
  raw_response?: string
  nrc_code?: number
  nrc_name?: string
  error?: string
}

export interface UDSRequestParams {
  service: string
  params: Record<string, unknown>
  request_id?: number
  response_id?: number
  timeout?: number
}

export async function sendUDSRequest(body: UDSRequestParams): Promise<UDSResult> {
  const res = await fetch('/api/uds/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}
