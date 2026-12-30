import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import type { Component } from 'vue'
import UsageView from '@/views/user/UsageView.vue'
import AdminUsageView from '@/views/admin/UsageView.vue'
import UsageTable from '@/components/admin/usage/UsageTable.vue'
import UsageCacheShare from '../packs/override/components/UsageCacheShare.vue'
import * as custom from '../active'
import en from '../packs/override/locales/en'
import zh from '../packs/override/locales/zh'

const { rows } = vi.hoisted(() => ({
  rows: [
    { id: 1, request_id: 'cached', input_tokens: 4719, output_tokens: 1639, cache_read_tokens: 110720, cache_creation_tokens: 0, image_count: 0, billing_mode: 'token' },
    { id: 2, request_id: 'uncached', input_tokens: 300, output_tokens: 20, cache_read_tokens: 0, cache_creation_tokens: 0, image_count: 0, billing_mode: 'token' },
    { id: 3, request_id: 'image', input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_creation_tokens: 0, image_count: 1, image_size: '1K', billing_mode: 'image' },
  ],
}))

vi.mock('@/api', () => ({
  usageAPI: {
    query: vi.fn(async () => ({ items: rows, total: rows.length })),
    getStats: vi.fn(async () => ({ endpoints: [], upstream_endpoints: [], endpoint_paths: [] })),
    getDashboardModels: vi.fn(async () => ({ models: [] })),
    getDashboardSnapshotV2: vi.fn(async () => ({ trend: [], groups: [] })),
  },
  keysAPI: { list: vi.fn(async () => ({ items: [], pages: 1 })) },
  userGroupsAPI: { getAvailable: vi.fn(async () => []) },
}))
vi.mock('@/api/admin', () => ({
  adminAPI: {
    usage: {
      list: vi.fn(async () => ({ items: rows, total: rows.length })),
      getStats: vi.fn(async () => ({ endpoints: [], upstream_endpoints: [], endpoint_paths: [] })),
    },
    dashboard: {
      getModelStats: vi.fn(async () => ({ models: [] })),
      getSnapshotV2: vi.fn(async () => ({ trend: [], groups: [] })),
    },
  },
}))
vi.mock('@/api/admin/usage', () => ({ adminUsageAPI: { list: vi.fn() } }))
vi.mock('@/api/admin/ops', () => ({ listErrorLogs: vi.fn() }))
vi.mock('vue-router', async () => ({
  ...await vi.importActual('vue-router'),
  useRoute: () => ({ query: {} }),
}))
vi.mock('@/stores/app', () => ({
  useAppStore: () => ({ cachedPublicSettings: {}, showError: vi.fn() }),
}))
let locale: 'zh' | 'en' = 'zh'
vi.mock('vue-i18n', async () => ({
  ...await vi.importActual('vue-i18n'),
  useI18n: () => ({
    t: (key: string) => {
      const messages = locale === 'zh' ? zh : en
      if (key === 'custom.usage.cacheShare') return messages.custom.usage.cacheShare
      if (key === 'custom.usage.cacheShareHint') return messages.custom.usage.cacheShareHint
      return key
    },
  }),
}))

const tableStubs = {
  DataTable: { props: ['data'], template: '<div><div v-for="row in data" :key="row.id"><slot name="cell-tokens" :row="row" /></div></div>' },
  EmptyState: true, Icon: true, Teleport: true,
}

function mountUsage(view: Component) {
  return mount(view, {
    global: { stubs: {
      ...tableStubs,
      AppLayout: { template: '<div><slot /></div>' },
      Pagination: true, Select: true, DateRangePicker: true, UsageStatsCards: true,
      UserErrorRequestsTable: true, ModelDistributionChart: true, GroupDistributionChart: true,
      EndpointDistributionChart: true, TokenUsageTrend: true,
      UsageFilters: true, UsageExportProgress: true, UsageCleanupDialog: true,
      UserBalanceHistoryModal: true, UserTokenRanking: true,
      OpsErrorLogTable: true, OpsErrorDetailModal: true,
    } },
  })
}

afterEach(() => vi.restoreAllMocks())

it.each([
  [79990, '79.99%', 'text-white'],
  [80000, '80.00%', 'text-amber-400'],
  [89990, '89.99%', 'text-amber-400'],
  [89999, '90.00%', 'text-emerald-400'],
  [90000, '90.00%', 'text-emerald-400'],
  [null, '\u2014', 'text-slate-400'],
] as const)('colors the displayed cache share for %s read tokens', async (read, label, color) => {
  const row = read === null ? null : { input_tokens: 100000 - read, cache_read_tokens: read, cache_creation_tokens: 0 }
  const wrapper = mount(UsageCacheShare, { props: { row } })
  try {
    expect(wrapper.get('.tabular-nums').text()).toBe(label)
    expect(wrapper.get('.tabular-nums').classes()).toContain(`dark:${color}`)
    await wrapper.setProps({ detail: true })
    expect(wrapper.get('.tabular-nums').classes()).toContain(color)
  } finally {
    wrapper.unmount()
  }
})

describe.each([
  ['user', UsageView],
  ['admin', AdminUsageView],
] as const)('custom cache share integration: %s page', (_name, view) => {
  it.each(['zh', 'en'] as const)('renders the real page and token tooltip in %s', async (language) => {
    locale = language
    const wrapper = mountUsage(view)
    try {
      await flushPromises()
      await vi.waitFor(() => expect(wrapper.findAll('[data-testid="usage-cache-share"]')).toHaveLength(2))
      const indicators = wrapper.findAll('[data-testid="usage-cache-share"]')
      expect(indicators[0].text()).toContain('95.91%')
      expect(indicators[0].text()).toContain(language === 'zh' ? zh.custom.usage.cacheShare : en.custom.usage.cacheShare)
      expect(indicators[1].text()).toContain('0.00%')
      await wrapper.find('.group.relative').trigger('mouseenter')
      expect(wrapper.get('[data-testid="usage-cache-share-detail"]').text()).toContain('95.91%')
    } finally {
      wrapper.unmount()
    }
  })

  it('leaves the page unchanged when the active pack has no extension', async () => {
    vi.spyOn(custom, 'getCustomUsageCacheIndicator').mockReturnValue(null)
    const wrapper = mountUsage(view)
    try {
      await flushPromises()
      expect(wrapper.findComponent(UsageTable).props('data')).toHaveLength(3)
      expect(wrapper.find('[data-testid="usage-cache-share"]').exists()).toBe(false)
      await wrapper.find('.group.relative').trigger('mouseenter')
      expect(wrapper.find('[data-testid="usage-cache-share-detail"]').exists()).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })
})

describe('custom cache share integration: shared table', () => {
  it('keeps shared tables unchanged without extension slots', async () => {
    const wrapper = mount(UsageTable, {
      props: { data: rows as unknown as import('@/types').AdminUsageLog[], columns: [] },
      global: { stubs: tableStubs },
    })
    try {
      expect(wrapper.text()).toContain('110.7K')
      expect(wrapper.find('[data-testid="usage-cache-share"]').exists()).toBe(false)
      await wrapper.find('.group.relative').trigger('mouseenter')
      expect(wrapper.find('[data-testid="usage-cache-share-detail"]').exists()).toBe(false)
    } finally {
      wrapper.unmount()
    }
  })
})
