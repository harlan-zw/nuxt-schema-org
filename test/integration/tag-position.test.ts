import { resolve } from 'node:path'
import { $fetch, setup } from '@nuxt/test-utils'
import { describe, expect, it } from 'vitest'

await setup({
  rootDir: resolve(import.meta.dirname, '../fixtures/tag-position'),
  server: true,
  browser: false,
})

async function schemaOrgPosition(path: string) {
  const html = await $fetch<string>(path)
  const script = html.indexOf('<script type="application/ld+json"')
  expect(script).toBeGreaterThan(-1)
  return script < html.indexOf('</head>')
    ? 'head'
    : 'body'
}

describe('tagPosition', () => {
  it('renders the graph in the head when the module option is `head`', async () => {
    expect(await schemaOrgPosition('/')).toBe('head')
  })

  it('lets useSchemaOrg() override the module option', async () => {
    expect(await schemaOrgPosition('/body')).toBe('body')
  })
})
