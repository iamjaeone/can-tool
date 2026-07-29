import { describe, it, expect } from 'vitest'
import { parseHexId, parseHexData } from './canInput'

describe('parseHexId', () => {
  it('parse_valid_hex_id', () => {
    expect(parseHexId('100')).toBe(256)
  })

  it('parse_hex_id_with_prefix', () => {
    expect(parseHexId('0x100')).toBe(256)
  })

  it('parse_id_zero', () => {
    expect(parseHexId('0')).toBe(0)
  })

  it('parse_id_max_valid', () => {
    expect(parseHexId('7FF')).toBe(0x7FF)
  })

  it('parse_id_out_of_range_returns_null', () => {
    expect(parseHexId('800')).toBeNull()
  })

  it('parse_empty_id_returns_null', () => {
    expect(parseHexId('')).toBeNull()
  })

  it('parse_non_hex_returns_null', () => {
    expect(parseHexId('xyz')).toBeNull()
  })
})

describe('parseHexData', () => {
  it('parse_valid_hex_data', () => {
    expect(parseHexData('12 34')).toEqual([0x12, 0x34])
  })

  it('parse_single_byte', () => {
    expect(parseHexData('AB')).toEqual([0xAB])
  })

  it('parse_empty_data_returns_empty_array', () => {
    expect(parseHexData('')).toEqual([])
  })

  it('parse_data_too_long_returns_null', () => {
    expect(parseHexData('00 01 02 03 04 05 06 07 08')).toBeNull()
  })

  it('parse_invalid_hex_returns_null', () => {
    expect(parseHexData('ZZ')).toBeNull()
  })

  it('parse_byte_out_of_range_returns_null', () => {
    expect(parseHexData('FF FF FF FF FF FF FF FF 01')).toBeNull()
  })
})
