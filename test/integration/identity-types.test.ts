import { resolve } from 'node:path'
import { setup } from '@nuxt/test-utils'
import { describe, expect, it } from 'vitest'
import { defineLocalBusiness, definePerson } from '../../src/schema'
import { $fetchSchemaOrg } from './utils'

describe.each([
  {
    name: 'definePerson with a custom @type',
    config: {
      schemaOrg: {
        identity: definePerson({
          '@type': ['Person', 'Patient'],
          'name': 'Harlan',
        }),
      },
    },
    expected: ['Person', 'Patient'],
  },
  {
    name: 'defineLocalBusiness with a custom @type',
    config: {
      schemaOrg: {
        identity: defineLocalBusiness({ '@type': 'Restaurant', 'name': 'Harlan Hamburgers' } as any),
      },
    },
    expected: ['Organization', 'LocalBusiness', 'Restaurant'],
  },
  {
    name: 'module config type array',
    config: {
      schemaOrg: {
        identity: {
          type: ['LocalBusiness', 'Restaurant'],
          name: 'Harlan Hamburgers',
        },
      },
    },
    expected: ['Organization', 'LocalBusiness', 'Restaurant'],
  },
  {
    name: 'site config @type',
    config: {
      site: {
        identity: { '@type': 'Person', 'name': 'Harlan' },
      },
    },
    expected: 'Person',
  },
  {
    name: 'site config type array',
    config: {
      site: {
        identity: {
          type: ['Organization', 'Store'],
          name: 'Nuxt SEO',
        },
      },
    },
    expected: ['Organization', 'Store'],
  },
])('identity $name', async ({ config, expected }) => {
  await setup({
    rootDir: resolve(import.meta.dirname, '../fixtures/identity-types'),
    dev: true,
    server: true,
    browser: false,
    nuxtConfig: config as any,
  })

  it('renders the identity @type', async () => {
    const schema = await $fetchSchemaOrg('/')
    const identity = schema['@graph'].find((node: any) => node['@id'] === 'https://nuxtseo.com/#identity')

    expect(identity['@type']).toEqual(expected)
  })
})
