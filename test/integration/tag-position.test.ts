import { resolve } from 'node:path'
import { $fetch, setup } from '@nuxt/test-utils'
import { describe, expect, it } from 'vitest'

await setup({
  rootDir: resolve(import.meta.dirname, '../fixtures/tag-position'),
  server: true,
  browser: false,
})

describe('tagPosition', () => {
  it('renders the graph in the head when the module option is `head`', async () => {
    const html = await $fetch<string>('/')
    const script = html.indexOf('<script type="application/ld+json"')
    expect(script).toBeGreaterThan(-1)
    expect(script).toBeGreaterThan(html.indexOf('<head>'))
    expect(script).toBeLessThan(html.indexOf('</head>'))
  })
})
