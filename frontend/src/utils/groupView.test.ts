import { describe, it, expect } from 'vitest'
import { buildGroupView } from './groupView'
import type { CANMessage } from '../hooks/useCANWebSocket'

const makeMsg = (id: string, data = '00', timestamp = 0): CANMessage => ({
  timestamp,
  id,
  data,
  dlc: 1,
  is_extended_id: false,
})

describe('buildGroupView', () => {
  it('returns empty array for no messages', () => {
    expect(buildGroupView([])).toEqual([])
  })

  it('groups messages by id', () => {
    const msgs = [makeMsg('0x100'), makeMsg('0x200'), makeMsg('0x100')]

    const result = buildGroupView(msgs)

    expect(result).toHaveLength(2)
  })

  it('shows latest data for each id', () => {
    const msgs = [makeMsg('0x100', '01'), makeMsg('0x100', '02')]

    const result = buildGroupView(msgs)

    expect(result[0].data).toBe('02')
  })

  it('calculates period between last two messages of same id', () => {
    const msgs = [makeMsg('0x100', '00', 1.0), makeMsg('0x100', '00', 1.1)]

    const result = buildGroupView(msgs)

    expect(result[0].period).toBeCloseTo(100, 0)
  })

  it('returns null period for single message per id', () => {
    const result = buildGroupView([makeMsg('0x100')])

    expect(result[0].period).toBeNull()
  })

  it('sorts entries by id', () => {
    const msgs = [makeMsg('0x200'), makeMsg('0x100')]

    const result = buildGroupView(msgs)

    expect(result[0].id).toBe('0x100')
    expect(result[1].id).toBe('0x200')
  })

  it('counts all messages per id', () => {
    const msgs = [makeMsg('0x100'), makeMsg('0x100'), makeMsg('0x100')]

    const result = buildGroupView(msgs)

    expect(result[0].count).toBe(3)
  })
})
