import { resolve } from 'node:path'
import { $fetch, fetch, setup } from '@nuxt/test-utils'
import { load } from 'cheerio'
import { describe, expect, it } from 'vitest'
import { $fetchSchemaOrg } from './utils'

await setup({
  rootDir: resolve(import.meta.dirname, '../fixtures/basic'),
  server: true,
  browser: false,
})

async function fetchClientScripts(path: string) {
  const $ = load(await $fetch<string>(path))
  const scripts = $('script[src], link[rel="modulepreload"]')
    .map((_, el) => $(el).attr('src') || $(el).attr('href'))
    .get()
    .filter(src => src.endsWith('.js'))
  expect(scripts.length).toBeGreaterThan(0)
  const code = await Promise.all(scripts.map(src => $fetch<string>(src, { responseType: 'text' })))
  return code.join('\n')
}

describe('pages', () => {
  it('renders the graph at the end of the body by default', async () => {
    const html = await $fetch<string>('/')
    const script = html.indexOf('<script type="application/ld+json"')
    expect(script).toBeGreaterThan(html.indexOf('</head>'))
    // after the app root, so it is at the body close and not the body open
    const appRoot = html.indexOf('<div id="__nuxt">')
    expect(appRoot).toBeGreaterThan(-1)
    expect(script).toBeGreaterThan(appRoot)
    expect(script).toBeLessThan(html.indexOf('</body>'))
  })

  it('render index', async () => {
    const schema = await $fetchSchemaOrg('/')

    // Snapshot
    expect(schema).toMatchInlineSnapshot(`
      {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@id": "https://nuxtseo.com/#website",
            "@type": "WebSite",
            "description": "The quickest and easiest way to build Schema.org graphs for Nuxt.",
            "name": "My Website",
            "publisher": {
              "@id": "https://nuxtseo.com/#identity",
            },
            "url": "https://nuxtseo.com/",
          },
          {
            "@id": "https://nuxtseo.com/#webpage",
            "@type": "WebPage",
            "about": {
              "@id": "https://nuxtseo.com/#identity",
            },
            "description": "The quickest and easiest way to build Schema.org graphs for Nuxt.",
            "isPartOf": {
              "@id": "https://nuxtseo.com/#website",
            },
            "potentialAction": [
              {
                "@type": "ReadAction",
                "target": [
                  "https://nuxtseo.com/",
                ],
              },
            ],
            "url": "https://nuxtseo.com/",
          },
          {
            "@id": "https://nuxtseo.com/#identity",
            "@type": "Person",
            "jobTitle": "Software Engineer",
            "name": "Harlan",
            "url": "https://nuxtseo.com/",
          },
        ],
      }
    `)
  })

  it('render computed ref with Nuxt composable context', async () => {
    const schema = await $fetchSchemaOrg('/computed-nuxt-context')

    const articleNode = schema['@graph'].find(n => n['@type'] === 'Article')
    expect(articleNode).toBeTruthy()
    expect(articleNode.headline).toContain('Computed context test')
    expect(articleNode.description).toBe('Testing computed ref with Nuxt composable context')
  })

  it('render computed post', async () => {
    const schema = await $fetchSchemaOrg('/reactivity-computed')

    const articleNode = schema['@graph'].filter(n => n['@type'] === 'Article')[0]
    expect(articleNode).toEqual(
      {
        '@id': 'https://nuxtseo.com/reactivity-computed#article',
        '@type': 'Article',
        'author': {
          '@id': 'https://nuxtseo.com/#identity',
        },
        'description': 'Harlan Wilton - Last Name',
        'headline': 'Harlan Wilton - Last Name',
        'image': {
          '@id': 'https://nuxtseo.com/reactivity-computed#/schema/image/1',
        },
        'isPartOf': {
          '@id': 'https://nuxtseo.com/reactivity-computed#webpage',
        },
        'mainEntityOfPage': {
          '@id': 'https://nuxtseo.com/reactivity-computed#webpage',
        },
        'publisher': {
          '@id': 'https://nuxtseo.com/#identity',
        },
        'thumbnailUrl': 'https://emojiguide.org/images/emoji/n/3ep4zx1jztp0n.png',
      },
    )
    expect(schema['@graph'].find(n => n['@id'] === articleNode.image['@id'])).toMatchObject({
      '@type': 'ImageObject',
      'url': 'https://emojiguide.org/images/emoji/n/3ep4zx1jztp0n.png',
    })
  })
  it('applies schema-org:meta hook overrides', async () => {
    const schema = await $fetchSchemaOrg('/plugin-override')
    const webPage = schema['@graph'].find(n => n['@type'] === 'WebPage')
    expect(webPage['@id']).toBe('https://override-example.com/plugin-override#webpage')
    expect(webPage.url).toBe('https://override-example.com/plugin-override')
    const webSite = schema['@graph'].find(n => n['@type'] === 'WebSite')
    expect(new URL(webSite['@id']).host).toBe('override-example.com')
  })

  it('ranks a schema-org:meta hook url above a page canonical link', async () => {
    const schema = await $fetchSchemaOrg('/plugin-override-canonical')
    const webPage = schema['@graph'].find(n => n['@type'] === 'WebPage')
    expect(webPage['@id']).toBe('https://override-example.com/custom-path#webpage')
    expect(webPage.url).toBe('https://override-example.com/custom-path')
  })

  it('uses the page canonical link for the WebPage url', async () => {
    const schema = await $fetchSchemaOrg('/canonical')
    const webPage = schema['@graph'].find(n => n['@type'] === 'WebPage')
    expect(webPage.url).toBe('https://nuxtseo.com/canonical-target')
    expect(webPage['@id']).toBe('https://nuxtseo.com/canonical-target#webpage')
  })

  it('awaits an async schema-org:meta hook', async () => {
    const schema = await $fetchSchemaOrg('/plugin-override-async')
    const webPage = schema['@graph'].find(n => n['@type'] === 'WebPage')
    expect(webPage.url).toBe('https://async-override-example.com/plugin-override-async')
  })

  it('leaves other routes untouched by the schema-org:meta hook', async () => {
    const schema = await $fetchSchemaOrg('/about')
    const webPage = schema['@graph'].find(n => n['@type'] === 'AboutPage' || n['@type']?.includes?.('AboutPage'))
    expect(webPage.url).toBe('https://nuxtseo.com/about')
  })

  it('tree-shakes useSchemaOrg calls from the client bundle', async () => {
    const schema = await $fetchSchemaOrg('/tree-shake')
    expect(schema['@graph'].find(n => n['@type'] === 'WebPage').name).toBe('tree-shaken-page')
    expect(schema['@graph'].find(n => n['@id'] === 'https://nuxtseo.com/#deep-alias').name).toBe('tree-shaken-deep-alias')

    const code = await fetchClientScripts('/tree-shake')
    expect(code).not.toContain('tree-shaken-page')
    expect(code).not.toContain('tree-shaken-alias')
    expect(code).not.toContain('tree-shaken-unhead')
    expect(code).not.toContain('tree-shaken-deep-alias')
  })

  it('renders component slots without shipping the schema-org runtime to the client', async () => {
    const html = await $fetch<string>('/components-slot')
    expect(html).toMatch(/<article[^>]*><!--\[--><h1>Slot Article<\/h1><!--\]--><\/article>/)

    const schema = await $fetchSchemaOrg('/components-slot')
    expect(schema['@graph'].find(n => n['@type'] === 'Article').headline).toBe('Slot Article')

    const code = await fetchClientScripts('/components-slot')
    expect(code).not.toContain('schema-org-graph')
  })

  it.each([
    { path: '/does-not-exist', status: 404 },
    { path: '/error-500', status: 500 },
  ])('omits Schema.org JSON-LD on $status error page ($path)', async ({ path, status }) => {
    const res = await fetch(path, {
      headers: { accept: 'text/html' },
    })
    expect(res.status).toBe(status)
    expect(res.headers.get('content-type')).toContain('text/html')

    const html = await res.text()
    const $ = load(html)
    expect($('script[type="application/ld+json"]')).toHaveLength(0)
  })
})
