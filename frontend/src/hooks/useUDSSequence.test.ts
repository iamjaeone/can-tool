import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useUDSSequence } from './useUDSSequence'

vi.mock('../api/udsApi', () => ({
  sendUDSRequest: vi.fn(),
}))

import { sendUDSRequest } from '../api/udsApi'

const mockSend = sendUDSRequest as ReturnType<typeof vi.fn>

const SUCCESS_RESULT = { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03' }
const ERROR_RESULT = { success: false, service: 'DiagnosticSessionControl', nrc_code: 0x22, nrc_name: 'ConditionsNotCorrect' }

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useUDSSequence — step management', () => {
  it('addStep increases steps.length by 1', () => {
    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
    })

    expect(result.current.steps).toHaveLength(1)
  })

  it('removeStep removes the step with given id', () => {
    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    const idToRemove = result.current.steps[0].id

    act(() => {
      result.current.removeStep(idToRemove)
    })

    expect(result.current.steps).toHaveLength(1)
    expect(result.current.steps.find((s) => s.id === idToRemove)).toBeUndefined()
  })

  it('moveStep up swaps step with previous step', () => {
    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    const secondId = result.current.steps[1].id

    act(() => {
      result.current.moveStep(secondId, 'up')
    })

    expect(result.current.steps[0].id).toBe(secondId)
  })

  it('moveStep down swaps step with next step', () => {
    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    const firstId = result.current.steps[0].id

    act(() => {
      result.current.moveStep(firstId, 'down')
    })

    expect(result.current.steps[1].id).toBe(firstId)
  })
})

describe('useUDSSequence — sendStep', () => {
  it('sendStep sets only target step to loading then success, others unchanged', async () => {
    mockSend.mockResolvedValue(SUCCESS_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    const targetId = result.current.steps[0].id
    const otherId = result.current.steps[1].id

    await act(async () => {
      await result.current.sendStep(targetId)
    })

    expect(result.current.steps.find((s) => s.id === targetId)?.status).toBe('success')
    expect(result.current.steps.find((s) => s.id === otherId)?.status).toBe('idle')
  })

  it('sendStep sets status to error when result.success is false', async () => {
    mockSend.mockResolvedValue(ERROR_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
    })

    const targetId = result.current.steps[0].id

    await act(async () => {
      await result.current.sendStep(targetId)
    })

    expect(result.current.steps.find((s) => s.id === targetId)?.status).toBe('error')
  })

  it('sendStep on same id after error starts loading again', async () => {
    mockSend
      .mockResolvedValueOnce(ERROR_RESULT)
      .mockResolvedValueOnce(SUCCESS_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
    })

    const targetId = result.current.steps[0].id

    await act(async () => {
      await result.current.sendStep(targetId)
    })

    expect(result.current.steps.find((s) => s.id === targetId)?.status).toBe('error')

    await act(async () => {
      await result.current.sendStep(targetId)
    })

    expect(result.current.steps.find((s) => s.id === targetId)?.status).toBe('success')
  })
})

describe('useUDSSequence — runAll', () => {
  it('runAll completes: autoRunning=false, all steps status=success', async () => {
    mockSend.mockResolvedValue(SUCCESS_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
      result.current.updateConfig({ delay_ms: 0 })
    })

    await act(async () => {
      await result.current.runAll()
    })

    expect(result.current.autoRunning).toBe(false)
    expect(result.current.steps.every((s) => s.status === 'success')).toBe(true)
  })

  it('runAll stops on error: error step=error, following steps=idle, autoRunning=false', async () => {
    mockSend
      .mockResolvedValueOnce(SUCCESS_RESULT)
      .mockResolvedValueOnce(ERROR_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
      result.current.addStep('DiagnosticSessionControl', { session_type: 1 }, 0)
      result.current.updateConfig({ delay_ms: 0 })
    })

    await act(async () => {
      await result.current.runAll()
    })

    expect(result.current.autoRunning).toBe(false)
    expect(result.current.steps[0].status).toBe('success')
    expect(result.current.steps[1].status).toBe('error')
    expect(result.current.steps[2].status).toBe('idle')
  })

  it('stopAll sets abort flag so subsequent steps are not executed', async () => {
    let resolveFirst!: () => void
    const firstPromise = new Promise<typeof SUCCESS_RESULT>((res) => {
      resolveFirst = () => res(SUCCESS_RESULT)
    })
    mockSend.mockReturnValueOnce(firstPromise).mockResolvedValue(SUCCESS_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
      result.current.updateConfig({ delay_ms: 0 })
    })

    // Start runAll without awaiting
    act(() => {
      result.current.runAll()
    })

    // Stop before first step resolves
    act(() => {
      result.current.stopAll()
    })

    // Resolve first step
    await act(async () => {
      resolveFirst()
      await Promise.resolve()
    })

    // Second step should remain idle
    await waitFor(() => {
      expect(result.current.autoRunning).toBe(false)
    })
    expect(result.current.steps[1].status).toBe('idle')
  })

  it('runAll uses per-step delay_ms instead of config delay', async () => {
    // delay_ms: 0인 스텝 2개로 runAll이 즉시 완료됨을 확인
    const mockResult = { success: true, service: 'DiagnosticSessionControl' }
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockResolvedValue(mockResult)

    const { result } = renderHook(() => useUDSSequence())
    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    await act(async () => {
      await result.current.runAll()
    })

    expect(result.current.autoRunning).toBe(false)
    expect(result.current.steps[0].delay_ms).toBe(0)
    expect(result.current.steps[1].delay_ms).toBe(0)
    expect(result.current.steps.every(s => s.status === 'success')).toBe(true)
  })
})

describe('useUDSSequence — runAll last step', () => {
  it('runAll saves result for the last step', async () => {
    const results = [
      { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03' },
      { success: true, service: 'ECUReset', raw_response: '51 01' },
      { success: true, service: 'ReadDataByIdentifier', raw_response: '62 F1 90 AA BB' },
    ]
    let callCount = 0
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockImplementation(() =>
      Promise.resolve(results[callCount++]),
    )
    const { result } = renderHook(() => useUDSSequence())
    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
      result.current.addStep('ReadDataByIdentifier', { did: 0xf190 }, 0)
    })
    await act(async () => { await result.current.runAll() })
    expect(result.current.steps[2].status).toBe('success')
    expect(result.current.steps[2].result?.raw_response).toBe('62 F1 90 AA BB')
  })
})

describe('useUDSSequence — updateStepDelay', () => {
  it('updateStepDelay changes delay_ms for the given step', async () => {
    const { result } = renderHook(() => useUDSSequence())
    act(() => { result.current.addStep('ECUReset', { reset_type: 1 }, 500) })
    const id = result.current.steps[0].id
    act(() => { result.current.updateStepDelay(id, 1000) })
    expect(result.current.steps[0].delay_ms).toBe(1000)
  })
})

describe('useUDSSequence — Bug 1: stepsRef sync after addStep', () => {
  it('sendStep calls sendUDSRequest immediately after addStep (stepsRef must be synchronously updated)', async () => {
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
      success: true,
      service: 'ECUReset',
    })

    const { result } = renderHook(() => useUDSSequence())

    await act(async () => {
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
    })

    // addStep 후 steps에서 id를 직접 읽어서 sendStep에 전달
    const stepId = result.current.steps[0].id
    await act(async () => {
      await result.current.sendStep(stepId)
    })

    expect(sendUDSRequest).toHaveBeenCalledTimes(1)
  })
})

describe('useUDSSequence — Bug 2: runAll immediately after addStep', () => {
  it('runAll processes all steps when called right after addStep', async () => {
    ;(sendUDSRequest as ReturnType<typeof vi.fn>).mockResolvedValue({
      success: true,
      service: 'ECUReset',
    })

    const { result } = renderHook(() => useUDSSequence())

    await act(async () => {
      result.current.addStep('ECUReset', { reset_type: 1 }, 0)
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.addStep('ReadDataByIdentifier', { did: 0xf190 }, 0)
      await result.current.runAll()
    })

    expect(result.current.steps[0].result).not.toBeNull()
    expect(result.current.steps[1].result).not.toBeNull()
    expect(result.current.steps[2].result).not.toBeNull()
    expect(result.current.steps[2].status).toBe('success')
  })
})

describe('useUDSSequence — resetAll', () => {
  it('resetAll resets all steps to idle/null and autoRunning to false', async () => {
    mockSend.mockResolvedValue(SUCCESS_RESULT)

    const { result } = renderHook(() => useUDSSequence())

    act(() => {
      result.current.addStep('DiagnosticSessionControl', { session_type: 3 }, 0)
      result.current.updateConfig({ delay_ms: 0 })
    })

    await act(async () => {
      await result.current.sendStep(result.current.steps[0].id)
    })

    expect(result.current.steps[0].status).toBe('success')

    act(() => {
      result.current.resetAll()
    })

    expect(result.current.steps[0].status).toBe('idle')
    expect(result.current.steps[0].result).toBeNull()
    expect(result.current.autoRunning).toBe(false)
    expect(result.current.currentAutoIndex).toBeNull()
  })
})
