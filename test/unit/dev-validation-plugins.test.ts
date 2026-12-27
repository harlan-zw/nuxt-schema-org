import type { NuxtApp } from 'nuxt/app'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18nInitPlugin from '../../src/runtime/app/plugins/i18n/init'
import initPlugin from '../../src/runtime/app/plugins/init'

const state = vi.hoisted(() => ({
  afterResolveHooks: [] as Array<(ctx: { tags: { key: string, innerHTML: string }[] }) => void>,
}))

vi.mock('nuxt/app', () => ({
  defineNuxtPlugin: (plugin: { setup: unknown }) => plugin.setup,
  injectHead: () => ({
    use: () => {},
    push: () => ({
      patch: () => {},
    }),
    hooks: {
      hook: (name: string, fn: any) => {
        if (name === 'tags:afterResolve')
          state.afterResolveHooks.push(fn)
      },
    },
  }),
  useRoute: () => ({ path: '/faq', meta: {} }),
  useRuntimeConfig: () => ({
    app: { baseURL: '/' },
  }),
}))

vi.mock('#site-config/app/composables/useSiteConfig', () => ({
  useSiteConfig: () => ({ url: 'https://example.com', trailingSlash: false }),
}))

vi.mock('#site-config/app/composables/utils', () => ({
  createSitePathResolver: () => (path: string) => `https://example.com${path}`,
}))

vi.mock('../../src/runtime/app/utils/config', () => ({
  useSchemaOrgConfig: () => ({ reactive: true, minify: false }),
}))

function createMockNuxtApp() {
  return {
    hooks: {
      hookOnce: () => {},
      callHook: async () => {},
    },
  } as unknown as NuxtApp
}

describe('init plugins dev validation wiring', () => {
  beforeEach(() => {
    state.afterResolveHooks = []
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it.each([
    { name: 'default init plugin', plugin: initPlugin },
    { name: 'i18n init plugin', plugin: i18nInitPlugin },
  ])('$name warns in dev for untyped nodes and empty FAQPage', async ({ plugin }) => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await (plugin as unknown as (app: NuxtApp) => void)(createMockNuxtApp())

    const innerHTML = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/faq#webpage',
          '@type': ['WebPage', 'FAQPage'],
        },
        { '@id': 'https://example.com/faq#/schema//1', 'name': 'Missing type' },
      ],
    })
    for (const hook of state.afterResolveHooks) {
      hook({
        tags: [
          { key: 'schema-org-graph', innerHTML },
        ],
      })
    }

    expect(warnSpy).toHaveBeenCalledWith('[nuxt-schema-org] FAQPage "https://example.com/faq#webpage" has no mainEntity. Add Question nodes with defineQuestion().')
    expect(warnSpy).toHaveBeenCalledWith('[nuxt-schema-org] Node "https://example.com/faq#/schema//1" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().')
  })
})
