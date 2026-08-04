import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createCanBus } from './canBus'

describe('canBus', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('background_traffic_starts_on_first_subscribe', () => {
    const bus = createCanBus()
    const received: string[] = []
    bus.subscribe((msg) => received.push(msg.id))

    vi.advanceTimersByTime(1000)

    expect(received.length).toBeGreaterThan(0)
  })

  it('pushMessage_notifies_subscribers_immediately', () => {
    const bus = createCanBus()
    const received: string[] = []
    bus.subscribe((msg) => received.push(msg.id))

    bus.pushMessage('7DF', '02 10 03', 3)

    expect(received).toContain('7DF')
  })

  it('cyclic_start_emits_at_period', () => {
    const bus = createCanBus()
    const received: string[] = []
    bus.subscribe((msg) => { if (msg.id === '300') received.push(msg.data) })
    bus.cyclicAdd(0x300, [1, 2], 100)

    bus.cyclicStart(0x300)
    vi.advanceTimersByTime(250)

    expect(received.length).toBe(2)
    expect(received[0]).toBe('01 02')
  })

  it('cyclic_stop_halts_emission', () => {
    const bus = createCanBus()
    const received: number[] = []
    bus.subscribe((msg) => { if (msg.id === '300') received.push(1) })
    bus.cyclicAdd(0x300, [1], 100)
    bus.cyclicStart(0x300)
    vi.advanceTimersByTime(150)
    bus.cyclicStop(0x300)
    const countAtStop = received.length

    vi.advanceTimersByTime(500)

    expect(received.length).toBe(countAtStop)
  })

  it('recording_captures_messages_between_start_and_stop', () => {
    const bus = createCanBus()
    bus.subscribe(() => {})
    bus.startRecording()
    bus.pushMessage('100', '00', 1)
    bus.pushMessage('200', '00', 1)

    const rows = bus.stopRecording()

    expect(rows.length).toBe(2)
  })

  it('messages_not_recorded_before_start', () => {
    const bus = createCanBus()
    bus.subscribe(() => {})
    bus.pushMessage('100', '00', 1)
    bus.startRecording()

    const rows = bus.stopRecording()

    expect(rows.length).toBe(0)
  })
})
