import { beforeEach, describe, expect, it, vi } from 'vitest'
import { maybeAddIdentitySchemaOrg } from '../../src/runtime/app/utils/shared'

const state = vi.hoisted(() => ({
  identity: undefined as unknown,
  nodes: [] as Array<{ define: string, input: Record<string, any> }>,
}))

vi.mock('@unhead/schema-org/vue', () => ({
  defineOrganization: (input: Record<string, any>) => ({ define: 'Organization', input }),
  definePerson: (input: Record<string, any>) => ({ define: 'Person', input }),
  defineLocalBusiness: (input: Record<string, any>) => ({ define: 'LocalBusiness', input }),
}))

vi.mock('nuxt/app', () => ({}))

vi.mock('#site-config/app/composables/useSiteConfig', () => ({
  useSiteConfig: () => ({ url: 'https://example.com', name: 'Example' }),
}))

vi.mock('#site-config/app/composables/utils', () => ({}))

vi.mock('../../src/runtime/app/composables/useSchemaOrg', () => ({
  useSchemaOrg: (nodes: typeof state.nodes) => {
    state.nodes.push(...nodes)
  },
}))

vi.mock('../../src/runtime/app/utils/config', () => ({
  useSchemaOrgConfig: () => ({ identity: state.identity }),
}))

function resolveIdentity(identity: unknown) {
  state.identity = identity
  maybeAddIdentitySchemaOrg()
  return state.nodes[0]!
}

describe('identity resolver', () => {
  beforeEach(() => {
    state.nodes = []
  })

  it('uses `type` over a custom @type', () => {
    const node = resolveIdentity({
      'type': 'Person',
      '@type': ['Person', 'Patient'],
    })

    expect(node.define).toBe('Person')
    expect(node.input['@type']).toEqual(['Person', 'Patient'])
    expect(node.input).not.toHaveProperty('type')
  })

  it('falls back to a known @type', () => {
    expect(resolveIdentity({ '@type': 'Person' }).define).toBe('Person')
  })

  it('uses the most specific known type in an array', () => {
    const node = resolveIdentity({
      type: ['Organization', 'LocalBusiness', 'Store'],
    })

    expect(node.define).toBe('LocalBusiness')
    expect(node.input['@type']).toEqual(['Organization', 'LocalBusiness', 'Store'])
    expect(node.input).not.toHaveProperty('type')
  })

  it('merges a `type` array into a custom @type', () => {
    expect(resolveIdentity({
      'type': ['Person', 'Patient'],
      '@type': 'Person',
    }).input['@type']).toEqual(['Person', 'Patient'])
  })

  it('defaults to an organization for unknown types', () => {
    expect(resolveIdentity({ '@type': 'Restaurant' }).define).toBe('Organization')
    state.nodes = []
    expect(resolveIdentity('Store').define).toBe('Organization')
  })
})
