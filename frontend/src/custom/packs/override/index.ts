import { defineAsyncComponent } from 'vue'
import type { RouteRecordRaw } from 'vue-router'
import type { CustomPack } from '@/custom/core/types'
import LatestAnnouncementVisitPopup from '@/custom/packs/override/views/LatestAnnouncementVisitPopup.vue'
import enLocale from '@/custom/packs/override/locales/en'
import zhLocale from '@/custom/packs/override/locales/zh'

const routes: RouteRecordRaw[] = [
  {
    path: '/docs',
    name: 'Docs',
    component: () => import('@/custom/packs/override/views/DocsView.vue'),
    meta: {
      requiresAuth: false,
      title: 'Documentation',
      titleKey: 'custom.nav.integrationDocs',
      allowInBackendMode: true
    }
  },
  {
    path: '/pricing',
    name: 'Pricing',
    component: () => import('@/custom/packs/override/views/PricingRouteView.vue'),
    meta: {
      requiresAuth: false,
      title: 'Pricing',
      titleKey: 'custom.nav.modelPricing',
      allowInBackendMode: true
    }
  }
]

const overridePack: CustomPack = {
  id: 'override',
  displayName: 'Override',
  usageCacheIndicator: defineAsyncComponent(() => import('./components/UsageCacheShare.vue')),
  routes,
  navItems: [
    {
      path: '/pricing',
      label: 'Model Pricing',
      labelKey: 'custom.nav.modelPricing',
      icon: 'price-tag',
      scope: 'user',
      order: 100
    },
    {
      path: '/pricing',
      label: 'Model Pricing',
      labelKey: 'custom.nav.modelPricing',
      icon: 'price-tag',
      scope: 'personal',
      order: 100
    },
    {
      path: '/docs',
      label: 'Documentation',
      labelKey: 'custom.nav.integrationDocs',
      icon: 'book',
      scope: 'user',
      order: 110
    },
    {
      path: '/docs',
      label: 'Documentation',
      labelKey: 'custom.nav.integrationDocs',
      icon: 'book',
      scope: 'personal',
      order: 110
    }
  ],
  appOverlays: [
    LatestAnnouncementVisitPopup
  ],
  pageOverrides: {
    home: defineAsyncComponent(() => import('@/custom/packs/override/views/HomeView.vue'))
  },
  locales: {
    en: enLocale,
    zh: zhLocale
  }
}

export default overridePack
