import { describe, it, expect, vi } from 'vitest'
import { processCANMessage, MAX_DISPLAY } from './useCANWebSocket'

const makeMsg = (id: string) => ({
  timestamp: 0,
  id,
  data: '00',
  dlc: 1,
  is_extended_id: false,
})

describe('processCANMessage', () => {
  it('messages_capped_at_max_display', () => {
    const full = Array.from({ length: MAX_DISPLAY }, (_, i) => makeMsg(String(i)))

    const result = processCANMessage(full, makeMsg('new'), false)

    expect(result.length).toBe(MAX_DISPLAY)
  })

  it('oldest_message_removed_when_full', () => {
    const msgs = [makeMsg('1'), makeMsg('2'), makeMsg('3')]

    const result = processCANMessage(msgs, makeMsg('4'), false, 3)

    expect(result[0].id).toBe('2')
  })

  it('does_not_call_slice_when_full', () => {
    const msgs = [makeMsg('1'), makeMsg('2'), makeMsg('3')]
    const sliceSpy = vi.spyOn(Array.prototype, 'slice')

    processCANMessage(msgs, makeMsg('4'), false, 3)

    expect(sliceSpy).not.toHaveBeenCalled()
    sliceSpy.mockRestore()
  })

  it('messages_not_updated_when_frozen', () => {
    const msgs = [makeMsg('1')]

    const result = processCANMessage(msgs, makeMsg('2'), true)

    expect(result.length).toBe(1)
  })

  it('messages_resume_after_unfreeze_new_message_added', () => {
    // NOTE: 실제 resume 시 setMessages([])로 기존 메시지 초기화 후 이 함수 호출됨.
    // 이 테스트는 초기화 후 새 메시지가 정상 추가됨을 검증.
    const result = processCANMessage([], makeMsg('new'), false)

    expect(result.length).toBe(1)
  })
})
