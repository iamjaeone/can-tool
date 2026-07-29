import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BottomPanel } from './BottomPanel'

vi.mock('./TxPanel', () => ({
  TxPanel: () => <div data-testid="tx-panel">TX Panel</div>,
}))

vi.mock('./UdsPanel', () => ({
  UdsPanel: ({ activeSubTab }: { activeSubTab: string }) => (
    <div data-testid="uds-panel" data-subtab={activeSubTab}>UDS Panel</div>
  ),
}))

describe('BottomPanel tab switching', () => {
  it('shows TxPanel by default and UdsPanel is hidden', () => {
    render(<BottomPanel sendControl={vi.fn()} />)

    const txPanel = screen.getByTestId('tx-panel')
    const udsPanel = screen.getByTestId('uds-panel')

    expect(txPanel.closest('.hidden')).toBeNull()
    expect(udsPanel.closest('.hidden')).not.toBeNull()
  })

  it('shows UdsPanel and hides TxPanel when UDS tab is clicked', () => {
    render(<BottomPanel sendControl={vi.fn()} />)

    fireEvent.click(screen.getByText(/UDS 진단/))

    const txPanel = screen.getByTestId('tx-panel')
    const udsPanel = screen.getByTestId('uds-panel')

    expect(txPanel.closest('.hidden')).not.toBeNull()
    expect(udsPanel.closest('.hidden')).toBeNull()
  })

  it('preserves TxPanel DOM when switching TX -> UDS -> TX', () => {
    render(<BottomPanel sendControl={vi.fn()} />)

    fireEvent.click(screen.getByText(/UDS 진단/))
    fireEvent.click(screen.getByText(/CAN TX/))

    expect(screen.getByTestId('tx-panel')).toBeInTheDocument()
  })

  it('shows UDS sub-tab buttons when UDS tab is active', () => {
    render(<BottomPanel sendControl={vi.fn()} />)

    fireEvent.click(screen.getByText(/UDS 진단/))

    expect(screen.getByText('Single Request')).toBeInTheDocument()
    expect(screen.getByText('Sequence')).toBeInTheDocument()
  })

  it('passes activeSubTab to UdsPanel', () => {
    render(<BottomPanel sendControl={vi.fn()} />)

    fireEvent.click(screen.getByText(/UDS 진단/))
    expect(screen.getByTestId('uds-panel').getAttribute('data-subtab')).toBe('single')

    fireEvent.click(screen.getByText('Sequence'))
    expect(screen.getByTestId('uds-panel').getAttribute('data-subtab')).toBe('sequence')
  })
})
