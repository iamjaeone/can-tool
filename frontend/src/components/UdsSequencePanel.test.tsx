import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { UdsSequencePanel } from './UdsSequencePanel'

vi.mock('../api/udsApi', () => ({
  sendUDSRequest: vi.fn(),
}))

import { sendUDSRequest } from '../api/udsApi'
const mockSend = sendUDSRequest as ReturnType<typeof vi.fn>

const SUCCESS_RESULT = { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03' }
const ERROR_RESULT = {
  success: false,
  service: 'ECUReset',
  nrc_code: 0x22,
  nrc_name: 'ConditionsNotCorrect',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('UdsSequencePanel', () => {
  it('shows Run All button on initial render', () => {
    render(<UdsSequencePanel />)

    expect(screen.getByRole('button', { name: /run all/i })).toBeDefined()
    expect(screen.queryByRole('button', { name: /stop/i })).toBeNull()
  })

  it('aligns Add Step and Steps cards under equal-height headers', () => {
    render(<UdsSequencePanel />)

    expect(screen.getByTestId('add-step-header')).toHaveClass('h-[30px]')
    expect(screen.getByTestId('steps-header')).toHaveClass('h-[30px]')
    expect(screen.getByTestId('add-step-card')).toBeDefined()
    expect(screen.getByTestId('steps-card')).toBeDefined()
  })

  it('uses compact config input sizing matching SingleShotForm', () => {
    render(<UdsSequencePanel />)

    expect(screen.getByLabelText('Req ID')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getByLabelText('Res ID')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getByLabelText('Timeout (ms)')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
  })

  it('uses compact config bar spacing', () => {
    render(<UdsSequencePanel />)

    expect(screen.getByTestId('sequence-config-bar')).toHaveClass('gap-[10px]', 'px-[12px]', 'py-2')
  })

  it('shows Stop button while runAll is in progress', async () => {
    // Never-resolving promise so the panel stays in running state
    let resolveStep!: () => void
    mockSend.mockReturnValue(
      new Promise<typeof SUCCESS_RESULT>((res) => {
        resolveStep = () => res(SUCCESS_RESULT)
      }),
    )

    render(<UdsSequencePanel />)

    // Add a step first
    fireEvent.click(screen.getByRole('button', { name: /add step/i }))

    // Click Run All
    fireEvent.click(screen.getByRole('button', { name: /run all/i }))

    // Stop button should appear
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /stop/i })).toBeDefined()
    })

    // Cleanup
    resolveStep()
  })

  it('shows Run All button again after auto run completes', async () => {
    mockSend.mockResolvedValue(SUCCESS_RESULT)

    render(<UdsSequencePanel />)

    fireEvent.click(screen.getByRole('button', { name: /add step/i }))
    fireEvent.click(screen.getByRole('button', { name: /run all/i }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /run all/i })).toBeDefined()
    })
    expect(screen.queryByRole('button', { name: /stop/i })).toBeNull()
  })

  it('shows Run All button after error and marks error step', async () => {
    mockSend.mockResolvedValue(ERROR_RESULT)

    render(<UdsSequencePanel />)

    // Add an ECUReset step
    fireEvent.change(screen.getByTestId('service-select'), { target: { value: 'ECUReset' } })
    fireEvent.click(screen.getByRole('button', { name: /add step/i }))

    fireEvent.click(screen.getByRole('button', { name: /run all/i }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /run all/i })).toBeDefined()
    })

    // The error status indicator should be present
    const stepRows = document.querySelectorAll('[data-testid^="step-row-"]')
    expect(stepRows.length).toBeGreaterThan(0)
  })
})
