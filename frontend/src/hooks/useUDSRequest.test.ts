import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUDSRequest } from './useUDSRequest'

vi.mock('../api/udsApi', () => ({
  sendUDSRequest: vi.fn(),
}))

import { sendUDSRequest } from '../api/udsApi'

describe('useUDSRequest', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('initial status is idle and result is null', () => {
    const { result } = renderHook(() => useUDSRequest())

    expect(result.current.status).toBe('idle')
    expect(result.current.result).toBeNull()
  })

  it('sending sets status to loading', async () => {
    let resolvePromise!: (val: unknown) => void
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockReturnValueOnce(
      new Promise((res) => { resolvePromise = res })
    )

    const { result } = renderHook(() => useUDSRequest())
    act(() => {
      result.current.sendRequest({ service: 'DiagnosticSessionControl', params: { session_type: 3 } })
    })

    expect(result.current.status).toBe('loading')
    resolvePromise({ success: true, service: 'DiagnosticSessionControl' })
  })

  it('success response sets result and status to success', async () => {
    const mockResult = { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03 00 19 01 F4' }
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockResult)

    const { result } = renderHook(() => useUDSRequest())
    await act(async () => {
      await result.current.sendRequest({ service: 'DiagnosticSessionControl', params: { session_type: 3 } })
    })

    expect(result.current.status).toBe('success')
    expect(result.current.result).toEqual(mockResult)
  })

  it('nrc response sets status to error', async () => {
    const mockResult = { success: false, service: 'DiagnosticSessionControl', nrc_code: 0x22, nrc_name: 'ConditionsNotCorrect' }
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce(mockResult)

    const { result } = renderHook(() => useUDSRequest())
    await act(async () => {
      await result.current.sendRequest({ service: 'DiagnosticSessionControl', params: { session_type: 3 } })
    })

    expect(result.current.status).toBe('error')
    expect(result.current.result?.nrc_code).toBe(0x22)
  })
})
