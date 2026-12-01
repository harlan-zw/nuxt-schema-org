import type { NuxtApp } from 'nuxt/app'
import { beforeEach, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { initSchemaOrgMeta } from '../../src/runtime/app/utils/shared'

const state = vi.hoisted(() => ({
  route: undefined as { path: string, meta: Record<string, any> } | undefined,
  patches: [] as any[],
}))

vi.mock('nuxt/app', () => ({
  injectHead: () => ({
    push: () => ({
      patch: (input: unknown) => {
        state.patches.push(input)
      },
    }),
  }),
  useRoute: () => state.route,
  useRuntimeConfig: () => ({
    app: { baseURL: '/' },
  }),
}))

vi.mock('#site-config/app/composables/useSiteConfig', () => ({
  useSiteConfig: () => ({ url: 'https://example.com' }),
}))

vi.mock('#site-config/app/composables/utils', () => ({
  createSitePathResolver: () => (path: string) => `https://example.com${path}`,
}))

vi.mock('../../src/runtime/app/composables/useSchemaOrg', () => ({
  useSchemaOrg: () => {},
}))
vi.mock('../../src/runtime/app/utils/config', () => ({
  useSchemaOrgConfig: () => ({}),
}))

beforeEach(() => {
  state.route = reactive({ path: '/', meta: {} })
  state.patches = []
})

it('updates the template params path on client-side navigation', async () => {
  initSchemaOrgMeta({
    hooks: {
      hookOnce: () => {},
      callHook: async () => {},
    },
  } as unknown as NuxtApp)

  state.route!.path = '/about'
  await nextTick()

  await vi.waitFor(() => expect(state.patches).toHaveLength(1))
  expect(state.patches[0].templateParams.schemaOrg).toMatchObject({
    host: 'https://example.com/',
    path: '/about',
  })
})

it('discards stale async hook resolutions after rapid navigation', async () => {
  const deferred = new Map<string, () => void>()
  initSchemaOrgMeta({
    hooks: {
      hookOnce: () => {},
      callHook: async (_name: string, meta: { path: string }) => {
        await new Promise<void>((resolve) => {
          deferred.set(meta.path, resolve)
        })
      },
    },
  } as unknown as NuxtApp)

  state.route!.path = '/slow'
  await nextTick()
  state.route!.path = '/fast'
  await nextTick()

  deferred.get('/fast')!()
  await vi.waitFor(() => expect(state.patches).toHaveLength(1))
  expect(state.patches[0].templateParams.schemaOrg.path).toBe('/fast')

  deferred.get('/slow')!()
  await new Promise(resolve => setTimeout(resolve, 0))

  expect(state.patches).toHaveLength(1)
  expect(state.patches.at(-1).templateParams.schemaOrg.path).toBe('/fast')
})
