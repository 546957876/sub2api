<template>
  <div v-if="detail" class="flex items-center justify-between gap-4" data-testid="usage-cache-share-detail">
    <span class="text-gray-400" :title="t('custom.usage.cacheShareHint')">{{ t('custom.usage.cacheShare') }}</span>
    <span class="font-bold tabular-nums" :class="valueColor">{{ displayValue }}</span>
  </div>
  <span
    v-else
    class="inline-flex items-center gap-1 whitespace-nowrap text-xs text-sky-700 dark:text-sky-400"
    :title="t('custom.usage.cacheShareHint')"
    data-testid="usage-cache-share"
  >
    <span>{{ t('custom.usage.cacheShare') }}</span>
    <span class="font-bold tabular-nums" :class="valueColor">{{ displayValue }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { calculateCacheShare, type CacheShareTokens } from '../usage/cacheShare'

const props = defineProps<{ row: CacheShareTokens | null; detail?: boolean }>()
const { t } = useI18n()
const percent = computed(() => calculateCacheShare(props.row)?.toFixed(2))
const displayValue = computed(() => percent.value === undefined ? '\u2014' : `${percent.value}%`)
const valueColor = computed(() => {
  // The detail tooltip has a dark background in both themes.
  if (percent.value === undefined) return props.detail ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
  const value = Number(percent.value)
  if (value >= 90) return props.detail ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
  if (value >= 80) return props.detail ? 'text-amber-400' : 'text-amber-700 dark:text-amber-400'
  return props.detail ? 'text-white' : 'text-gray-900 dark:text-white'
})
</script>
