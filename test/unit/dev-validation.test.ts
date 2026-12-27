import { createSchemaOrgGraph, defineArticle, defineLocalBusiness, definePerson, defineQuestion, defineWebPage, defineWebSite } from '@unhead/schema-org'
import { describe, expect, it, vi } from 'vitest'
import {
  createEntityIdReuseTracker,
  describeSchemaOrgGraphIssues,
  warnOnSchemaOrgGraphIssues,
} from '../../src/runtime/app/utils/dev-validation'

const meta = { host: 'https://example.com', url: 'https://example.com/clinic', path: '/clinic' }

function render(nodes: Record<string, any>[], routeMeta = meta) {
  const graph = createSchemaOrgGraph()
  graph.push(nodes)
  return {
    '@context': 'https://schema.org',
    '@graph': graph.resolveGraph(routeMeta),
  }
}

function createFakeHead(innerHTML: string) {
  let handler: ((context: { tags: { key: string, innerHTML: string }[] }) => void) | undefined
  return {
    head: {
      hooks: {
        hook: (_name: string, fn: any) => { handler = fn },
      },
    },
    fire: (overrideInnerHTML?: string) => handler?.({
      tags: [
        { key: 'schema-org-graph', innerHTML: overrideInnerHTML ?? innerHTML },
      ],
    }),
  }
}

describe('describeSchemaOrgGraphIssues', () => {
  it('names a raw node that has no @type', () => {
    const rendered = render([
      {
        name: 'Studio Smile',
        telephone: '+41225121208',
        address: { streetAddress: 'Chemin de la Chevillarde 43', addressCountry: 'CH' },
      },
    ])

    expect(rendered['@graph'][0]['@id']).toBe('https://example.com/clinic#/schema//1')
    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([
      'Node "https://example.com/clinic#/schema//1" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().',
    ])
  })

  it('names a complete JSON-LD document passed as one node', () => {
    const rendered = render([
      {
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'Organization', 'name': 'The Skin Club' },
        ],
      },
    ])

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([
      'Node "https://example.com/clinic#/schema//1" holds a complete JSON-LD document ("@graph"). Pass the items of its "@graph" array to useSchemaOrg() instead.',
    ])
  })

  it('accepts typed raw nodes and define functions', () => {
    const rendered = render([
      { '@type': 'MedicalService', 'name': 'Pediatric Dentistry' },
      defineLocalBusiness({
        name: 'Studio Smile',
        address: { streetAddress: 'Chemin de la Chevillarde 43', addressCountry: 'CH' },
      }),
    ])

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([])
  })

  it('ignores input that is not a JSON-LD graph', () => {
    expect(describeSchemaOrgGraphIssues(null)).toEqual([])
    expect(describeSchemaOrgGraphIssues({ '@graph': 'x' })).toEqual([])
  })

  it('warns for a node whose @type is empty', () => {
    const rendered = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': [], 'name': 'Studio Smile' },
        { '@type': '', 'name': 'Studio Smile Too' },
      ],
    }

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([
      'Node "(no @id)" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().',
      'Node "(no @id)" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().',
    ])
  })

  it('warns when defineWebPage FAQPage has no mainEntity', () => {
    const faqMeta = { host: 'https://example.com', url: 'https://example.com/faq', path: '/faq' }
    const rendered = render([
      defineWebPage({ '@type': 'FAQPage', 'name': 'FAQ' }),
    ], faqMeta)

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([
      'FAQPage "https://example.com/faq#webpage" has no mainEntity. Add Question nodes with defineQuestion().',
    ])
  })

  it.each([
    {
      label: 'missing mainEntity with string @type',
      node: { '@id': 'https://example.com/faq#webpage', '@type': 'FAQPage', 'name': 'FAQ' },
    },
    {
      label: 'empty array mainEntity with array @type',
      node: {
        '@id': 'https://example.com/faq#webpage',
        '@type': ['WebPage', 'FAQPage'],
        'mainEntity': [],
      },
    },
    {
      label: 'null mainEntity',
      node: { '@id': 'https://example.com/faq#webpage', '@type': 'FAQPage', 'mainEntity': null },
    },
    {
      label: 'empty object mainEntity',
      node: { '@id': 'https://example.com/faq#webpage', '@type': 'FAQPage', 'mainEntity': {} },
    },
  ])('warns for FAQPage with $label', ({ node }) => {
    const rendered = {
      '@context': 'https://schema.org',
      '@graph': [node],
    }

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([
      'FAQPage "https://example.com/faq#webpage" has no mainEntity. Add Question nodes with defineQuestion().',
    ])
  })

  it('accepts FAQPage with defineQuestion() or a non-empty mainEntity object', () => {
    const faqMeta = { host: 'https://example.com', url: 'https://example.com/faq', path: '/faq' }
    const withDefineQuestion = render([
      defineWebPage({ '@type': 'FAQPage', 'name': 'FAQ' }),
      defineQuestion({ name: 'How does it work?', acceptedAnswer: 'It works.' }),
    ], faqMeta)

    const withSingleObject = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/faq#webpage',
          '@type': 'FAQPage',
          'mainEntity': {
            '@type': 'Question',
            'name': 'Q?',
            'acceptedAnswer': { '@type': 'Answer', 'text': 'A.' },
          },
        },
      ],
    }

    expect(describeSchemaOrgGraphIssues(withDefineQuestion)).toEqual([])
    expect(describeSchemaOrgGraphIssues(withSingleObject)).toEqual([])
  })

  it('does not warn for regular WebPage nodes without mainEntity', () => {
    const rendered = render([
      defineWebPage({ name: 'About' }),
    ])

    expect(describeSchemaOrgGraphIssues(rendered)).toEqual([])
  })
})

describe('createEntityIdReuseTracker', () => {
  it('warns once when the same @id is emitted on different routes with different names', () => {
    const tracker = createEntityIdReuseTracker()
    const aliceGraph = render([
      definePerson({ name: 'Alice' }),
    ], { host: 'https://example.com', url: 'https://example.com/authors/alice', path: '/authors/alice' })
    const bobGraph = render([
      definePerson({ name: 'Bob' }),
    ], { host: 'https://example.com', url: 'https://example.com/authors/bob', path: '/authors/bob' })
    const charlieGraph = render([
      definePerson({ name: 'Charlie' }),
    ], { host: 'https://example.com', url: 'https://example.com/authors/charlie', path: '/authors/charlie' })

    expect(tracker.check(aliceGraph, '/authors/alice')).toEqual([])
    expect(tracker.check(bobGraph, '/authors/bob')).toEqual([
      'Routes "/authors/alice" ("Alice") and "/authors/bob" ("Bob") reuse "@id" "https://example.com#identity". Reusing one "@id" across routes merges distinct entities. Pass a unique "@id" such as "#/schema/person/<slug>" or a page-scoped "@id".',
    ])
    expect(tracker.check(charlieGraph, '/authors/charlie')).toEqual([])
  })

  it('does not warn when the same @id has the same name across different routes', () => {
    const tracker = createEntityIdReuseTracker()
    const aboutGraph = render([
      defineWebSite({ name: 'Acme' }),
      definePerson({ name: 'Harlan' }),
    ], { host: 'https://example.com', url: 'https://example.com/about', path: '/about' })
    const contactGraph = render([
      defineWebSite({ name: 'Acme' }),
      definePerson({ name: 'Harlan' }),
    ], { host: 'https://example.com', url: 'https://example.com/contact', path: '/contact' })

    expect(tracker.check(aboutGraph, '/about')).toEqual([])
    expect(tracker.check(contactGraph, '/contact')).toEqual([])
  })

  it('does not warn when the same route updates a node name (HMR or trailing slash)', () => {
    const tracker = createEntityIdReuseTracker()
    const first = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': 'Old Name' },
      ],
    }
    const updated = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': 'New Name' },
      ],
    }

    expect(tracker.check(first, '/about')).toEqual([])
    expect(tracker.check(updated, '/about/')).toEqual([])
    // After updating /about to "New Name", /contact with "New Name" matches with no warning.
    expect(tracker.check(updated, '/contact')).toEqual([])
  })

  it('does not warn when distinct routes use distinct page-scoped @ids', () => {
    const tracker = createEntityIdReuseTracker()
    const post1 = render([
      defineWebPage({ name: 'Post 1' }),
      defineArticle({
        headline: 'Post 1',
        author: { name: 'Alice' },
      }),
    ], { host: 'https://example.com', url: 'https://example.com/blog/1', path: '/blog/1' })
    const post2 = render([
      defineWebPage({ name: 'Post 2' }),
      defineArticle({
        headline: 'Post 2',
        author: { name: 'Bob' },
      }),
    ], { host: 'https://example.com', url: 'https://example.com/blog/2', path: '/blog/2' })

    expect(tracker.check(post1, '/blog/1')).toEqual([])
    expect(tracker.check(post2, '/blog/2')).toEqual([])
  })

  it('ignores nodes with missing @id, blank name, or missing route', () => {
    const tracker = createEntityIdReuseTracker()
    const graphA = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': '   ' },
        { '@type': 'Person', 'name': 'Alice' },
      ],
    }
    const graphB = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': 'Bob' },
        { '@type': 'Person', 'name': 'Bob' },
      ],
    }

    expect(tracker.check(graphA, '/a')).toEqual([])
    expect(tracker.check(graphB, '')).toEqual([])
    expect(tracker.check(graphB, undefined)).toEqual([])
    expect(tracker.check(graphB, '/b')).toEqual([])
  })

  it('does not warn for translated names across different i18n languages while still catching same-language reuse', () => {
    const tracker = createEntityIdReuseTracker()
    const enHome = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/en#website',
          '@type': 'WebSite',
          'name': 'Acme',
          'inLanguage': 'en-US',
        },
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': 'Acme' },
      ],
    }
    const zhHome = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/zh#website',
          '@type': 'WebSite',
          'name': '爱克美',
          'inLanguage': 'zh',
        },
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': '爱克美' },
      ],
    }
    const enOther = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/en#website',
          '@type': 'WebSite',
          'name': 'Acme',
          'inLanguage': 'en-US',
        },
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': 'Different Entity' },
      ],
    }

    expect(tracker.check(enHome, '/en')).toEqual([])
    expect(tracker.check(zhHome, '/zh')).toEqual([])
    expect(tracker.check(enOther, '/en/team/bob')).toHaveLength(1)
  })

  it('prefers WebPage inLanguage over an earlier WebSite inLanguage', () => {
    const tracker = createEntityIdReuseTracker()
    const enPage = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/#website',
          '@type': 'WebSite',
          'name': 'Acme',
          'inLanguage': 'en-US',
        },
        {
          '@id': 'https://example.com/en#webpage',
          '@type': 'WebPage',
          'inLanguage': 'en-US',
        },
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': 'Acme' },
      ],
    }
    const frPage = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/#website',
          '@type': 'WebSite',
          'name': 'Acme',
          'inLanguage': 'en-US',
        },
        {
          '@id': 'https://example.com/fr#webpage',
          '@type': 'WebPage',
          'inLanguage': 'fr-FR',
        },
        { '@id': 'https://example.com/#identity', '@type': 'Organization', 'name': 'Acme France' },
      ],
    }

    expect(tracker.check(enPage, '/en')).toEqual([])
    expect(tracker.check(frPage, '/fr')).toEqual([])
  })

  it('escapes newlines in interpolated entity names to keep warnings single-line', () => {
    const tracker = createEntityIdReuseTracker()
    const first = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': 'Alice' },
      ],
    }
    const second = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': 'Bob\nInjected' },
      ],
    }

    expect(tracker.check(first, '/a')).toEqual([])
    const warnings = tracker.check(second, '/b')
    expect(warnings).toHaveLength(1)
    expect(warnings[0]).not.toContain('\n')
    expect(warnings[0]).toContain('Bob\\nInjected')
  })

  it('evicts oldest entries once maxEntries is reached while continuing to track new @ids', () => {
    const tracker = createEntityIdReuseTracker(2)
    const mkGraph = (id: string, name: string) => ({
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': id, '@type': 'Person', name },
      ],
    })

    expect(tracker.check(mkGraph('https://example.com/#a', 'A1'), '/r1')).toEqual([])
    expect(tracker.check(mkGraph('https://example.com/#b', 'B1'), '/r2')).toEqual([])
    // Adding #c evicts #a (oldest).
    expect(tracker.check(mkGraph('https://example.com/#c', 'C1'), '/r3')).toEqual([])
    // #c is still tracked, so reusing #c with a different name warns.
    expect(tracker.check(mkGraph('https://example.com/#c', 'C2'), '/r4')).toHaveLength(1)
    // #a was evicted so re-recording it starts fresh rather than growing unboundedly.
    expect(tracker.check(mkGraph('https://example.com/#a', 'A2'), '/r5')).toEqual([])
  })
})

describe('warnOnSchemaOrgGraphIssues', () => {
  it('ignores an unparseable graph tag instead of throwing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { head, fire } = createFakeHead('not-json')

    expect(() => warnOnSchemaOrgGraphIssues(head as any)).not.toThrow()
    expect(() => fire()).not.toThrow()
    expect(warnSpy).not.toHaveBeenCalled()
    warnSpy.mockRestore()
  })

  it('warns once per message for untyped nodes and empty FAQPage', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const graph = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@id': 'https://example.com/faq#webpage',
          '@type': ['WebPage', 'FAQPage'],
        },
        { '@id': 'https://example.com/faq#/schema//1', 'name': 'Untyped' },
      ],
    })
    const { head, fire } = createFakeHead(graph)

    warnOnSchemaOrgGraphIssues(head as any)
    fire()
    fire()

    expect(warnSpy).toHaveBeenCalledTimes(2)
    expect(warnSpy).toHaveBeenCalledWith('[nuxt-schema-org] FAQPage "https://example.com/faq#webpage" has no mainEntity. Add Question nodes with defineQuestion().')
    expect(warnSpy).toHaveBeenCalledWith('[nuxt-schema-org] Node "https://example.com/faq#/schema//1" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().')
    warnSpy.mockRestore()
  })

  it('warns once per reused @id across separate SSR head instances when route is provided', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const tracker = createEntityIdReuseTracker()

    const req1 = createFakeHead(JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#/schema/person/1', '@type': 'Person', 'name': 'Alice' },
      ],
    }))
    const req2 = createFakeHead(JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#/schema/person/1', '@type': 'Person', 'name': 'Bob' },
      ],
    }))

    warnOnSchemaOrgGraphIssues(req1.head as any, {
      route: () => '/authors/alice',
      tracker,
    })
    warnOnSchemaOrgGraphIssues(req2.head as any, {
      route: () => '/authors/bob',
      tracker,
    })

    req1.fire()
    expect(warnSpy).not.toHaveBeenCalled()

    req2.fire()
    expect(warnSpy).toHaveBeenCalledTimes(1)
    expect(warnSpy.mock.calls[0]![0]).toContain('https://example.com/#/schema/person/1')
    expect(warnSpy.mock.calls[0]![0]).toContain('/authors/alice')
    expect(warnSpy.mock.calls[0]![0]).toContain('/authors/bob')
    warnSpy.mockRestore()
  })

  it('skips cross-route @id reuse tracking when route is omitted', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const tracker = createEntityIdReuseTracker()
    const checkSpy = vi.spyOn(tracker, 'check')

    const { head, fire } = createFakeHead(JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@id': 'https://example.com/#identity', '@type': 'Person', 'name': 'Alice' },
      ],
    }))

    warnOnSchemaOrgGraphIssues(head as any, { tracker })
    fire()

    expect(checkSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
    warnSpy.mockRestore()
  })
})
