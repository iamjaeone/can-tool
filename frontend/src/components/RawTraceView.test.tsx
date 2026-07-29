import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RawTraceView } from './RawTraceView'
import type { CANMessage } from '../hooks/useCANWebSocket'

const makeMsg = (index: number): CANMessage => ({
  timestamp: index,
  id: `0x${index.toString(16).toUpperCase()}`,
  data: `${index.toString(16).toUpperCase().padStart(2, '0')}`,
  dlc: 1,
  is_extended_id: false,
})

describe('RawTraceView', () => {
  it('renders newest messages first without rendering the whole trace', () => {
    const messages = Array.from({ length: 200 }, (_, i) => makeMsg(i))

    render(<RawTraceView messages={messages} isFrozen={false} />)

    expect(screen.getByText('199.000000')).toBeInTheDocument()
    expect(screen.getByText('0xC7')).toBeInTheDocument()
    expect(screen.queryByText('0.000000')).not.toBeInTheDocument()
  })
})
