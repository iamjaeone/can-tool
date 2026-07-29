import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { sendUDSRequest } from './udsApi'

describe('sendUDSRequest', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns UDSResult on success', async () => {
    const mockResult = { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03 00 19 01 F4' }
    ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResult,
    })

    const result = await sendUDSRequest({ service: 'DiagnosticSessionControl', params: { session_type: 3 } })

    expect(result.success).toBe(true)
    expect(result.service).toBe('DiagnosticSessionControl')
  })

  it('throws on http error', async () => {
    ;(fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      ok: false,
      text: async () => '{"detail":"Unsupported service: Unknown"}',
    })

    await expect(
      sendUDSRequest({ service: 'Unknown', params: {} })
    ).rejects.toThrow()
  })
})
