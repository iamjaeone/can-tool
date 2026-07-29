import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { UdsPanel } from './UdsPanel'

vi.mock('../api/udsApi', () => ({
  sendUDSRequest: vi.fn(),
}))

describe('UdsPanel content rendering', () => {
  it('renders Single Request content when activeSubTab is single', () => {
    render(<UdsPanel activeSubTab="single" />)
    expect(screen.getByRole('button', { name: /send request/i })).toBeDefined()
  })

  it('uses compact controls matching the cyclic form size', () => {
    render(<UdsPanel activeSubTab="single" />)

    expect(screen.getAllByLabelText('Service')[0]).toHaveClass('text-[12px]', 'rounded-[7px]', 'pl-[9px]', 'pr-[34px]', 'py-[7px]')
    expect(screen.getAllByLabelText('Session Type')[0]).toHaveClass('text-[12px]', 'rounded-[7px]', 'pl-[9px]', 'pr-[34px]', 'py-[7px]')
    expect(screen.getAllByLabelText('Req ID')[0]).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getAllByLabelText('Res ID')[0]).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
    expect(screen.getByRole('button', { name: /send request/i })).toHaveClass('text-[12px]', 'rounded-[7px]', 'px-[9px]', 'py-[7px]')
  })

  it('uses custom select chevrons in Single Request', () => {
    render(<UdsPanel activeSubTab="single" />)

    expect(screen.getAllByLabelText('Service')[0]).toHaveClass('appearance-none')
    expect(screen.getAllByTestId('select-chevron').length).toBeGreaterThan(0)
  })

  it('renders Sequence content when activeSubTab is sequence', () => {
    render(<UdsPanel activeSubTab="sequence" />)
    expect(screen.getByRole('button', { name: /run all/i })).toBeDefined()
    expect(screen.queryByRole('button', { name: /send request/i })).toBeNull()
  })

  it('preserves Sequence step list when re-rendered with different activeSubTab', () => {
    const { rerender } = render(<UdsPanel activeSubTab="sequence" />)

    fireEvent.click(screen.getByRole('button', { name: /add step/i }))
    expect(document.querySelectorAll('[data-testid^="step-row-"]').length).toBe(1)

    rerender(<UdsPanel activeSubTab="single" />)
    rerender(<UdsPanel activeSubTab="sequence" />)

    expect(document.querySelectorAll('[data-testid^="step-row-"]').length).toBe(1)
  })
})
