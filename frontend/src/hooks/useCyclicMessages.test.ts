import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useCyclicMessages } from './useCyclicMessages'
import { fetchCyclicList } from '../api/cyclicApi'

vi.mock('../api/cyclicApi', () => ({ fetchCyclicList: vi.fn() }))

const makeSendControl = () => vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(fetchCyclicList).mockResolvedValue([])
})

const makeEntry = (id: number) => ({
  id,
  idHex: `0x${id.toString(16).toUpperCase().padStart(3, '0')}`,
  data: [0x01],
  dataHex: '01',
  periodMs: 100,
})

describe('useCyclicMessages', () => {
  it('add_message_to_list', () => {
    const { result } = renderHook(() => useCyclicMessages(makeSendControl()))

    act(() => { result.current.add(makeEntry(0x100)) })

    expect(result.current.messages).toHaveLength(1)
  })

  it('remove_message_from_list', () => {
    const { result } = renderHook(() => useCyclicMessages(makeSendControl()))
    act(() => { result.current.add(makeEntry(0x100)) })

    act(() => { result.current.remove(0x100) })

    expect(result.current.messages).toHaveLength(0)
  })

  it('start_sets_running_true', () => {
    const { result } = renderHook(() => useCyclicMessages(makeSendControl()))
    act(() => { result.current.add(makeEntry(0x100)) })

    act(() => { result.current.start(0x100) })

    expect(result.current.messages[0].running).toBe(true)
  })

  it('stop_sets_running_false', () => {
    const { result } = renderHook(() => useCyclicMessages(makeSendControl()))
    act(() => { result.current.add(makeEntry(0x100)) })
    act(() => { result.current.start(0x100) })

    act(() => { result.current.stop(0x100) })

    expect(result.current.messages[0].running).toBe(false)
  })

  it('cannot_add_duplicate_id', () => {
    const { result } = renderHook(() => useCyclicMessages(makeSendControl()))
    act(() => { result.current.add(makeEntry(0x100)) })

    act(() => { result.current.add(makeEntry(0x100)) })

    expect(result.current.messages).toHaveLength(1)
  })

  it('initializes with backend state on mount', async () => {
    vi.mocked(fetchCyclicList).mockResolvedValueOnce([
      { id: 0x100, data: [0x12, 0x34], period_ms: 100, running: true },
      { id: 0x200, data: [0xAB], period_ms: 200, running: false },
    ])

    const { result } = renderHook(() => useCyclicMessages(vi.fn()))

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(2)
    })

    expect(result.current.messages[0].id).toBe(0x100)
    expect(result.current.messages[0].running).toBe(true)
    expect(result.current.messages[1].id).toBe(0x200)
    expect(result.current.messages[1].running).toBe(false)
  })

  it('keeps empty list when backend returns no cyclic messages', async () => {
    vi.mocked(fetchCyclicList).mockResolvedValueOnce([])

    const { result } = renderHook(() => useCyclicMessages(vi.fn()))

    await waitFor(() => expect(fetchCyclicList).toHaveBeenCalledTimes(1))
    expect(result.current.messages).toHaveLength(0)
  })

  it('keeps empty list when fetch fails', async () => {
    vi.mocked(fetchCyclicList).mockRejectedValueOnce(new Error('Network error'))

    const { result } = renderHook(() => useCyclicMessages(vi.fn()))

    await waitFor(() => expect(fetchCyclicList).toHaveBeenCalledTimes(1))
    expect(result.current.messages).toHaveLength(0)
  })
})
