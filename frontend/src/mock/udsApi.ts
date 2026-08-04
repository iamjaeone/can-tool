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

const CANNED_RESPONSES: Record<string, (params: Record<string, unknown>) => string> = {
  DiagnosticSessionControl: (p) => `50 0${p.session_type ?? 1} 00 32 01 F4`,
  ECUReset: (p) => `51 0${p.reset_type ?? 1}`,
  ReadDataByIdentifier: (p) => {
    const did = Number(p.did ?? 0).toString(16).toUpperCase().padStart(4, '0')
    return `62 ${did.slice(0, 2)} ${did.slice(2)} 31 32 33 34 35 36`
  },
  RoutineControl: (p) => `71 0${p.subfunction ?? 1} 00 01`,
}

export async function sendUDSRequest(body: UDSRequestParams): Promise<UDSResult> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  const gen = CANNED_RESPONSES[body.service]
  if (!gen) return { success: false, service: body.service, error: 'unsupported service' }
  return { success: true, service: body.service, raw_response: gen(body.params) }
}
