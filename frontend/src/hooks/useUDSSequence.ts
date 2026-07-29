import { useCallback, useRef, useState } from 'react'
import { sendUDSRequest, type UDSResult } from '../api/udsApi'

export type ServiceKey =
  | 'DiagnosticSessionControl'
  | 'ECUReset'
  | 'ReadDataByIdentifier'
  | 'RoutineControl'

export interface UdsSequenceStep {
  id: string
  service: ServiceKey
  params: Record<string, unknown>
  delay_ms: number
  status: 'idle' | 'loading' | 'success' | 'error'
  result: UDSResult | null
}

export interface UdsSequenceConfig {
  request_id: number
  response_id: number
  timeout: number
  delay_ms: number
}

const DEFAULT_CONFIG: UdsSequenceConfig = {
  request_id: 0x7df,
  response_id: 0x7e8,
  timeout: 2000,
  delay_ms: 500,
}

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function useUDSSequence() {
  const [steps, setSteps] = useState<UdsSequenceStep[]>([])
  const [config, setConfig] = useState<UdsSequenceConfig>(DEFAULT_CONFIG)
  const [autoRunning, setAutoRunning] = useState(false)
  const [currentAutoIndex, setCurrentAutoIndex] = useState<number | null>(null)

  // Keep a ref in sync with steps so runAll can read latest without closures
  const stepsRef = useRef<UdsSequenceStep[]>([])
  const configRef = useRef<UdsSequenceConfig>(DEFAULT_CONFIG)
  const abortRef = useRef(false)

  const syncSteps = (updater: (prev: UdsSequenceStep[]) => UdsSequenceStep[]) => {
    const next = updater(stepsRef.current)
    stepsRef.current = next
    setSteps(next)
  }

  const addStep = useCallback((service: ServiceKey, params: Record<string, unknown>, delay_ms: number) => {
    syncSteps((prev) => [
      ...prev,
      {
        id: generateId(),
        service,
        params,
        delay_ms,
        status: 'idle',
        result: null,
      },
    ])
  }, [])

  const removeStep = useCallback((id: string) => {
    syncSteps((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const moveStep = useCallback((id: string, direction: 'up' | 'down') => {
    syncSteps((prev) => {
      const idx = prev.findIndex((s) => s.id === id)
      if (idx === -1) return prev
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1
      if (swapIdx < 0 || swapIdx >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[swapIdx]] = [next[swapIdx], next[idx]]
      return next
    })
  }, [])

  const updateConfig = useCallback((patch: Partial<UdsSequenceConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch }
      configRef.current = next
      return next
    })
  }, [])

  const updateStepDelay = useCallback((id: string, delay_ms: number) => {
    syncSteps((prev) => prev.map((s) => (s.id === id ? { ...s, delay_ms } : s)))
  }, [])

  const sendStep = useCallback(async (id: string) => {
    const step = stepsRef.current.find((s) => s.id === id)
    if (!step) return

    syncSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: 'loading', result: null } : s)),
    )

    const cfg = configRef.current

    try {
      const result = await sendUDSRequest({
        service: step.service,
        params: step.params,
        request_id: cfg.request_id,
        response_id: cfg.response_id,
        timeout: cfg.timeout,
      })
      syncSteps((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, status: result.success ? 'success' : 'error', result } : s,
        ),
      )
    } catch (err) {
      syncSteps((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: 'error',
                result: {
                  success: false,
                  service: step.service,
                  error: err instanceof Error ? err.message : String(err),
                },
              }
            : s,
        ),
      )
    }
  }, [])

  const runAll = useCallback(async () => {
    abortRef.current = false
    setAutoRunning(true)

    const stepsSnapshot = [...stepsRef.current]
    const cfg = configRef.current

    for (let i = 0; i < stepsSnapshot.length; i++) {
      if (abortRef.current) break

      const stepId = stepsSnapshot[i].id
      const step = stepsRef.current.find((s) => s.id === stepId) ?? stepsSnapshot[i]
      setCurrentAutoIndex(i)

      syncSteps((prev) =>
        prev.map((s) => (s.id === step.id ? { ...s, status: 'loading', result: null } : s)),
      )

      let resultStatus: 'success' | 'error' = 'error'
      let stepResult: UDSResult | null = null

      try {
        const result = await sendUDSRequest({
          service: step.service,
          params: step.params,
          request_id: cfg.request_id,
          response_id: cfg.response_id,
          timeout: cfg.timeout,
        })
        resultStatus = result.success ? 'success' : 'error'
        stepResult = result
      } catch (err) {
        resultStatus = 'error'
        stepResult = {
          success: false,
          service: step.service,
          error: err instanceof Error ? err.message : String(err),
        }
      }

      syncSteps((prev) =>
        prev.map((s) =>
          s.id === step.id ? { ...s, status: resultStatus, result: stepResult } : s,
        ),
      )

      if (resultStatus === 'error') {
        break
      }

      if (i < stepsSnapshot.length - 1 && !abortRef.current) {
        await sleep(step.delay_ms)
      }
    }

    setAutoRunning(false)
    setCurrentAutoIndex(null)
  }, [])

  const stopAll = useCallback(() => {
    abortRef.current = true
  }, [])

  const resetAll = useCallback(() => {
    abortRef.current = true
    syncSteps((prev) => prev.map((s) => ({ ...s, status: 'idle', result: null })))
    setAutoRunning(false)
    setCurrentAutoIndex(null)
  }, [])

  return {
    steps,
    config,
    autoRunning,
    currentAutoIndex,
    addStep,
    removeStep,
    moveStep,
    updateConfig,
    updateStepDelay,
    sendStep,
    runAll,
    stopAll,
    resetAll,
  }
}
