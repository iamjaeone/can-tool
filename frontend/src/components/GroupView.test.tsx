import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GroupView } from './GroupView'
import type { CANMessage } from '../hooks/useCANWebSocket'

const makeMsg = (): CANMessage => ({
  timestamp: 123456789.123456,
  id: '0x100',
  data: '00 11 22 33 44 55 66 77',
  dlc: 8,
  is_extended_id: false,
})

describe('GroupView', () => {
  it('uses a wider timestamp column by taking space from the count area', () => {
    const { container } = render(<GroupView messages={[makeMsg()]} />)

    const header = screen.getByText('Last Timestamp').parentElement
    const timestampCell = screen.getByText('123456789.123456')
    const row = timestampCell.parentElement

    expect(header).toHaveClass('grid-cols-[120px_60px_1fr_72px_104px_168px]')
    expect(row).toHaveClass('grid-cols-[120px_60px_1fr_72px_104px_168px]')
    expect(screen.getByText('Last Timestamp')).not.toHaveClass('text-right')
    expect(timestampCell).not.toHaveClass('text-right')
    expect(container.textContent).toContain('00 11 22 33 44 55 66 77')
  })
})
