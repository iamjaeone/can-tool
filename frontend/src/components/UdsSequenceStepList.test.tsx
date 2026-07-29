import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UdsSequenceStepList } from './UdsSequenceStepList'
import type { UdsSequenceStep } from '../hooks/useUDSSequence'

function makeStep(overrides: Partial<UdsSequenceStep> = {}): UdsSequenceStep {
  return {
    id: crypto.randomUUID(),
    service: 'DiagnosticSessionControl',
    params: { session_type: 3 },
    delay_ms: 500,
    status: 'idle',
    result: null,
    ...overrides,
  }
}

describe('UdsSequenceStepList', () => {
  it('renders one row per step', () => {
    const steps = [makeStep(), makeStep(), makeStep()]
    render(
      <UdsSequenceStepList
        steps={steps}
        currentAutoIndex={null}
        autoRunning={false}
        onSendStep={vi.fn()}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    // Each row has a Send button
    expect(screen.getAllByRole('button', { name: /send/i })).toHaveLength(3)
  })

  it('applies highlight class to the row at currentAutoIndex', () => {
    const steps = [makeStep({ id: 'a' }), makeStep({ id: 'b' }), makeStep({ id: 'c' })]
    const { container } = render(
      <UdsSequenceStepList
        steps={steps}
        currentAutoIndex={1}
        autoRunning={true}
        onSendStep={vi.fn()}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    const rows = container.querySelectorAll('[data-testid^="step-row-"]')
    expect((rows[1] as HTMLElement).className).toContain('accentbg')
  })

  it('success status row has green indicator', () => {
    const steps = [makeStep({ id: 'ok', status: 'success' })]
    render(
      <UdsSequenceStepList
        steps={steps}
        currentAutoIndex={null}
        autoRunning={false}
        onSendStep={vi.fn()}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    const indicator = screen.getByTestId('status-ok')
    expect((indicator as HTMLElement).className).toContain('var(--green)')
  })

  it('error status row has red indicator', () => {
    const steps = [makeStep({ id: 'err', status: 'error' })]
    render(
      <UdsSequenceStepList
        steps={steps}
        currentAutoIndex={null}
        autoRunning={false}
        onSendStep={vi.fn()}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    const indicator = screen.getByTestId('status-err')
    expect((indicator as HTMLElement).className).toContain('var(--red)')
  })

  it('clicking Send calls onSendStep with the step id', () => {
    const onSendStep = vi.fn()
    const step = makeStep({ id: 'target' })
    render(
      <UdsSequenceStepList
        steps={[step]}
        currentAutoIndex={null}
        autoRunning={false}
        onSendStep={onSendStep}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /send/i }))

    expect(onSendStep).toHaveBeenCalledWith('target')
  })

  it('all Send buttons are disabled when autoRunning is true', () => {
    const steps = [makeStep(), makeStep()]
    render(
      <UdsSequenceStepList
        steps={steps}
        currentAutoIndex={0}
        autoRunning={true}
        onSendStep={vi.fn()}
        onRemoveStep={vi.fn()}
        onMoveStep={vi.fn()}
        onUpdateStepDelay={vi.fn()}
      />,
    )

    const sendButtons = screen.getAllByRole('button', { name: /send/i })
    sendButtons.forEach((btn) => {
      expect(btn).toBeDisabled()
    })
  })
})

describe('UdsSequenceStepList — ResultCell', () => {
  const defaultProps = {
    currentAutoIndex: null,
    autoRunning: false,
    onSendStep: vi.fn(),
    onRemoveStep: vi.fn(),
    onMoveStep: vi.fn(),
    onUpdateStepDelay: vi.fn(),
  }

  it('shows Positive label when result.success is true', () => {
    const step = makeStep({
      id: 'pos',
      status: 'success',
      result: { success: true, service: 'DiagnosticSessionControl', raw_response: '50 03' },
    })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} />)
    expect(screen.getByTestId('result-pos').textContent).toContain('Positive')
    expect(screen.getByTestId('result-pos').textContent).toContain('50 03')
  })

  it('shows Negative label and NRC when result.success is false and nrc_code exists', () => {
    const step = makeStep({
      id: 'neg',
      status: 'error',
      result: { success: false, service: 'ECUReset', nrc_code: 0x22, nrc_name: 'ConditionsNotCorrect' },
    })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} />)
    const cell = screen.getByTestId('result-neg')
    expect(cell.textContent).toContain('Negative')
    expect(cell.textContent).toContain('NRC 0x22')
    expect(cell.textContent).toContain('ConditionsNotCorrect')
  })

  it('shows Timeout label when result.error is timeout', () => {
    const step = makeStep({
      id: 'to',
      status: 'error',
      result: { success: false, service: 'ECUReset', error: 'timeout' },
    })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} />)
    expect(screen.getByTestId('result-to').textContent).toContain('Timeout')
  })

  it('shows Positive label without raw_response when success and no raw_response', () => {
    const step = makeStep({
      id: 'pos-no-raw',
      status: 'success',
      result: { success: true, service: 'ECUReset' },
    })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} />)
    expect(screen.getByTestId('result-pos-no-raw').textContent).toContain('Positive')
  })

  it('renders no result cell when result is null', () => {
    const step = makeStep({ id: 'no-result', status: 'idle', result: null })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} />)
    expect(screen.queryByTestId('result-no-result')).toBeNull()
  })
})

describe('UdsSequenceStepList — DelayInput', () => {
  const defaultProps = {
    currentAutoIndex: null,
    autoRunning: false,
    onSendStep: vi.fn(),
    onRemoveStep: vi.fn(),
    onMoveStep: vi.fn(),
    onUpdateStepDelay: vi.fn(),
  }

  it('calls onUpdateStepDelay with valid number on blur', async () => {
    const onUpdateStepDelay = vi.fn()
    const step = makeStep({ id: 'delay-test' })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} onUpdateStepDelay={onUpdateStepDelay} />)
    const input = screen.getByTestId('delay-input-delay-test')
    await userEvent.clear(input)
    await userEvent.type(input, '1000')
    fireEvent.blur(input)
    expect(onUpdateStepDelay).toHaveBeenCalledWith('delay-test', 1000)
  })

  it('shows red border when delay input is empty', async () => {
    const step = makeStep({ id: 'delay-invalid' })
    render(<UdsSequenceStepList steps={[step]} {...defaultProps} onUpdateStepDelay={vi.fn()} />)
    const input = screen.getByTestId('delay-input-delay-invalid')
    await userEvent.clear(input)
    expect(input).toHaveAttribute('data-invalid')
  })
})
