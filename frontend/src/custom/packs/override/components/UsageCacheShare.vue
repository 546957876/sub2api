<template>
  <div v-if="detail" class="flex items-center justify-between gap-4" data-testid="usage-cache-share-detail">
    <span class="text-gray-400" :title="t('custom.usage.cacheShareHint')">{{ t('custom.usage.cacheShare') }}</span>
    <span class="font-medium tabular-nums text-sky-400">{{ displayValue }}</span>
  </div>
  <span
    v-else
    class="inline-flex items-center gap-1 whitespace-nowrap text-xs text-sky-700 dark:text-sky-400"
    :title="t('custom.usage.cacheShareHint')"
    data-testid="usage-cache-share"
  >
    <span>{{ t('custom.usage.cacheShare') }}</span>
    <span class="font-medium tabular-nums">{{ displayValue }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { calculateCacheShare, type CacheShareTokens } from '../usage/cacheShare'

const props = defineProps<{ row: CacheShareTokens | null; detail?: boolean }>()
const { t } = useI18n()
const displayValue = computed(() => {
  const share = calculateCacheShare(props.row)
  return share === null ? '\u2014' : `${share.toFixed(2)}%`
})
</script>
