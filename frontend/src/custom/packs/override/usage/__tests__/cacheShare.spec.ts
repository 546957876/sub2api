import { describe, expect, it } from 'vitest'
import { calculateCacheShare } from '../cacheShare'

describe('cache share of recorded input tokens', () => {
  it.each([
    [4719, 110720, 0, 95.912126750925],
    [200, 500, 300, 50],
    [300, 0, 0, 0],
    [0, 0, 300, 0],
    [0, 300, 0, 100],
  ])('uses input=%s, read=%s, creation=%s', (input, read, creation, expected) => {
    expect(calculateCacheShare({ input_tokens: input, cache_read_tokens: read, cache_creation_tokens: creation }))
      .toBeCloseTo(expected, 6)
  })

  it('does not count output or cache-creation lifetime details twice', () => {
    const row = {
      input_tokens: 200, cache_read_tokens: 500, cache_creation_tokens: 300,
      output_tokens: 9000, cache_creation_5m_tokens: 100, cache_creation_1h_tokens: 200,
    }
    expect(calculateCacheShare(row)).toBe(50)
  })

  it.each([0, -1, NaN, Infinity])('handles absent input or invalid input=%s', (input) => {
    expect(calculateCacheShare({ input_tokens: input, cache_read_tokens: 0, cache_creation_tokens: 0 })).toBeNull()
  })

  it('does not turn missing records into a zero-percent claim', () => {
    expect(calculateCacheShare(null)).toBeNull()
    expect(calculateCacheShare(undefined)).toBeNull()
  })
})
