import type { UsageLog } from '@/types'

export type CacheShareTokens = Pick<UsageLog, 'input_tokens' | 'cache_read_tokens' | 'cache_creation_tokens'>

export function calculateCacheShare(tokens: CacheShareTokens | null | undefined): number | null {
  if (!tokens) return null
  const { input_tokens: input, cache_read_tokens: read, cache_creation_tokens: creation } = tokens
  if (![input, read, creation].every((value) => Number.isFinite(value) && value >= 0)) return null

  const total = input + read + creation
  return total > 0 && Number.isFinite(total) ? (read / total) * 100 : null
}
