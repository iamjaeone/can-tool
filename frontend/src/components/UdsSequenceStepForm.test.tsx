import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { UdsSequenceStepForm } from './UdsSequenceStepForm'

describe('UdsSequenceStepForm', () => {
  it('calls onAdd with DiagnosticSessionControl and default session_type=3 when Add Step clicked', () => {
    const onAdd = vi.fn()
    render(<UdsSequenceStepForm onAdd={onAdd} />)

    fireEvent.click(screen.getByRole('button', { name: /add step/i }))

    expect(onAdd).toHaveBeenCalledWith('DiagnosticSessionControl', { session_type: 3 }, 500)
  })

  it('Add button is disabled when DID hex input is invalid', () => {
    const onAdd = vi.fn()
    render(<UdsSequenceStepForm onAdd={onAdd} />)

    // Switch to ReadDataByIdentifier via data-testid
    fireEvent.change(screen.getByTestId('service-select'), {
      target: { value: 'ReadDataByIdentifier' },
    })

    const didInput = screen.getByPlaceholderText(/f190/i)
    fireEvent.change(didInput, { target: { value: 'ZZZZ' } })

    expect(screen.getByRole('button', { name: /add step/i })).toBeDisabled()
  })

  it('shows session type selector when DiagnosticSessionControl is selected', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByTestId('service-select'), {
      target: { value: 'DiagnosticSessionControl' },
    })

    expect(screen.getByText(/session type/i)).toBeDefined()
  })

  it('shows reset type selector when ECUReset is selected', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByTestId('service-select'), { target: { value: 'ECUReset' } })

    expect(screen.getByText(/reset type/i)).toBeDefined()
  })

  it('shows DID input when ReadDataByIdentifier is selected', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByTestId('service-select'), {
      target: { value: 'ReadDataByIdentifier' },
    })

    expect(screen.getByPlaceholderText(/f190/i)).toBeDefined()
  })

  it('shows Routine ID input when RoutineControl is selected', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    fireEvent.change(screen.getByTestId('service-select'), {
      target: { value: 'RoutineControl' },
    })

    expect(screen.getByPlaceholderText(/0001/i)).toBeDefined()
  })

  it('Add button is disabled when RoutineControl Routine ID hex is invalid', () => {
    const onAdd = vi.fn()
    render(<UdsSequenceStepForm onAdd={onAdd} />)

    fireEvent.change(screen.getByTestId('service-select'), {
      target: { value: 'RoutineControl' },
    })

    const ridInput = screen.getByPlaceholderText(/0001/i)
    fireEvent.change(ridInput, { target: { value: 'XYZ' } })

    expect(screen.getByRole('button', { name: /add step/i })).toBeDisabled()
  })

  it('disables Add button when delay is empty', async () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)
    await userEvent.clear(screen.getByTestId('delay-input'))
    expect(screen.getByRole('button', { name: /add step/i })).toBeDisabled()
  })

  it('shows red border on delay input when empty', async () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)
    await userEvent.clear(screen.getByTestId('delay-input'))
    expect(screen.getByTestId('delay-input')).toHaveAttribute('data-invalid')
  })

  it('uses compact input and select sizing matching SingleShotForm', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    expect(screen.getByTestId('service-select')).toHaveClass('text-[12px]', 'rounded-[7px]', 'pl-[9px]', 'py-[7px]')
    expect(screen.getByLabelText('Session Type')).toHaveClass('text-[12px]', 'rounded-[7px]', 'pl-[9px]', 'py-[7px]')
    expect(screen.getByTestId('delay-input')).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
  })

  it('uses a custom select chevron with reserved right padding', () => {
    render(<UdsSequenceStepForm onAdd={vi.fn()} />)

    expect(screen.getByTestId('service-select')).toHaveClass('appearance-none', 'pr-[34px]')
    expect(screen.getAllByTestId('select-chevron').length).toBeGreaterThan(0)
  })
})
