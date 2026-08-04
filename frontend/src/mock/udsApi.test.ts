import { describe, it, expect } from 'vitest'
import { sendUDSRequest } from './udsApi'

describe('sendUDSRequest (mock)', () => {
  it('returns_success_for_known_service', async () => {
    const result = await sendUDSRequest({ service: 'DiagnosticSessionControl', params: { session_type: 3 } })

    expect(result.success).toBe(true)
    expect(result.raw_response).toBeTruthy()
  })

  it('returns_failure_for_unknown_service', async () => {
    const result = await sendUDSRequest({ service: 'Unknown', params: {} })

    expect(result.success).toBe(false)
  })
})
