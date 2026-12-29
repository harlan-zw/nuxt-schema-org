import type { Unhead } from 'unhead/types'
import { withoutTrailingSlash } from 'ufo'

const DEFAULT_MAX_TRACKED_ENTITY_IDS = 500

export interface EntityIdReuseTracker {
  check: (rendered: unknown, route: string | undefined) => string[]
}

export interface SchemaOrgDevValidationOptions {
  route?: () => string | undefined
  tracker?: EntityIdReuseTracker
}

interface SeenEntity {
  name: string
  route: string
}

function hasValidType(type: unknown): boolean {
  if (typeof type === 'string')
    return type.length > 0
  return Array.isArray(type) && type.some(item => typeof item === 'string' && item.length > 0)
}

function hasTypeValue(type: unknown, expected: string): boolean {
  if (typeof type === 'string')
    return type === expected
  return Array.isArray(type) && type.includes(expected)
}

function isTrackableEntityId(id: string): boolean {
  return id.endsWith('#identity') || id.includes('#/schema/')
}

function extractLanguage(value: unknown): string {
  if (typeof value === 'string')
    return value.trim().toLowerCase()
  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === 'string' && item.trim().length > 0)
    return first
      ? first.trim().toLowerCase()
      : ''
  }
  return ''
}

function resolveGraphLanguage(nodes: unknown[]): string {
  let websiteLang = ''
  for (const node of nodes) {
    if (!node || typeof node !== 'object')
      continue
    const record = node as Record<string, unknown>
    const lang = extractLanguage(record.inLanguage)
    if (!lang)
      continue
    if (hasTypeValue(record['@type'], 'WebPage'))
      return lang
    if (!websiteLang && hasTypeValue(record['@type'], 'WebSite'))
      websiteLang = lang
  }
  return websiteLang
}

function extractOrigin(value: unknown): string {
  if (typeof value !== 'string')
    return ''
  const trimmed = value.trim()
  if (!trimmed || !URL.canParse(trimmed))
    return ''
  return new URL(trimmed).origin.toLowerCase()
}

function resolveGraphOrigin(nodes: unknown[]): string {
  let websiteOrigin = ''
  for (const node of nodes) {
    if (!node || typeof node !== 'object')
      continue
    const record = node as Record<string, unknown>
    const origin = extractOrigin(record.url) || extractOrigin(record['@id'])
    if (!origin)
      continue
    if (hasTypeValue(record['@type'], 'WebPage'))
      return origin
    if (!websiteOrigin && hasTypeValue(record['@type'], 'WebSite'))
      websiteOrigin = origin
  }
  return websiteOrigin
}

function formatLogString(value: string): string {
  return JSON.stringify(value)
}

function normalizeRoute(route: string | undefined): string {
  if (typeof route !== 'string')
    return ''
  const trimmed = route.trim()
  return trimmed.length > 0
    ? withoutTrailingSlash(trimmed)
    : ''
}

/**
 * Describes each root node of a rendered schema.org graph that has no `@type`.
 *
 * Only a raw object passed to `useSchemaOrg()` can reach the graph without a
 * type: every `defineX()` resolver sets one. Search engines ignore an untyped
 * node, so the module warns about it in development.
 */
export function describeSchemaOrgGraphIssues(rendered: unknown): string[] {
  const nodes = (rendered as { '@graph'?: unknown } | null)?.['@graph']
  if (!Array.isArray(nodes))
    return []
  const messages: string[] = []
  for (const node of nodes) {
    if (!node || typeof node !== 'object')
      continue
    const record = node as Record<string, unknown>
    if (hasValidType(record['@type']))
      continue
    const id = typeof record['@id'] === 'string' && record['@id'].length > 0
      ? record['@id']
      : '(no @id)'
    messages.push('@graph' in record
      ? `Node "${id}" holds a complete JSON-LD document ("@graph"). Pass the items of its "@graph" array to useSchemaOrg() instead.`
      : `Node "${id}" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().`)
  }
  return messages
}

/**
 * Tracks rendered entity `@id` nodes (`#identity` and `#/schema/*`) across SSR
 * dev requests in a bounded LRU map, keyed by origin, language, and `@id`.
 * Warns once per `@id` on an origin when two different routes emit different
 * non-empty `name` values for the same `@id`.
 */
export function createEntityIdReuseTracker(maxEntries = DEFAULT_MAX_TRACKED_ENTITY_IDS): EntityIdReuseTracker {
  const seen = new Map<string, SeenEntity>()
  const warnedIds = new Set<string>()

  return {
    check(rendered: unknown, route: string | undefined): string[] {
      if (maxEntries <= 0)
        return []
      const normalizedRoute = normalizeRoute(route)
      if (!normalizedRoute)
        return []
      const nodes = (rendered as { '@graph'?: unknown } | null)?.['@graph']
      if (!Array.isArray(nodes))
        return []

      const graphLang = resolveGraphLanguage(nodes)
      const graphOrigin = resolveGraphOrigin(nodes)
      const messages: string[] = []

      for (const node of nodes) {
        if (!node || typeof node !== 'object')
          continue
        const record = node as Record<string, unknown>
        const id = typeof record['@id'] === 'string'
          ? record['@id'].trim()
          : ''
        const name = typeof record.name === 'string'
          ? record.name.trim()
          : ''
        if (!id || !name || !isTrackableEntityId(id))
          continue

        const lang = extractLanguage(record.inLanguage) || graphLang
        const origin = extractOrigin(id) || extractOrigin(record.url) || graphOrigin
        const key = `${origin}\0${lang}\0${id}`
        const warnedKey = `${origin}\0${id}`
        const previous = seen.get(key)

        if (!previous) {
          if (seen.size >= maxEntries) {
            const oldestKey = seen.keys().next().value
            if (oldestKey !== undefined)
              seen.delete(oldestKey)
          }
          seen.set(key, { name, route: normalizedRoute })
          continue
        }

        // Refresh LRU order so shared site-wide @ids stay tracked.
        seen.delete(key)
        seen.set(key, previous)

        if (previous.route === normalizedRoute) {
          previous.name = name
          continue
        }
        if (previous.name === name)
          continue
        if (warnedIds.has(warnedKey))
          continue

        if (warnedIds.size >= maxEntries) {
          const oldestWarned = warnedIds.values().next().value
          if (oldestWarned !== undefined)
            warnedIds.delete(oldestWarned)
        }
        warnedIds.add(warnedKey)
        messages.push(`Routes ${formatLogString(previous.route)} (${formatLogString(previous.name)}) and ${formatLogString(normalizedRoute)} (${formatLogString(name)}) reuse "@id" ${formatLogString(id)}. Reusing one "@id" across routes merges distinct entities. Pass a unique "@id" such as "#/schema/person/<slug>" or a page-scoped "@id".`)
      }

      return messages
    },
  }
}

const serverEntityIdReuseTracker = createEntityIdReuseTracker()

/**
 * Warns once per issue about invalid schema.org graphs in development.
 */
export function warnOnSchemaOrgGraphIssues(
  head: Pick<Unhead<any>, 'hooks'>,
  options?: SchemaOrgDevValidationOptions,
) {
  const warned = new Set<string>()
  const tracker = options?.tracker ?? serverEntityIdReuseTracker
  head.hooks?.hook('tags:afterResolve', ({ tags }) => {
    const graphTag = tags.find(tag => tag.key === 'schema-org-graph' && typeof tag.innerHTML === 'string')
    if (!graphTag)
      return
    let rendered: unknown
    try {
      rendered = JSON.parse(graphTag.innerHTML as string)
    }
    catch {
      return
    }
    const messages = describeSchemaOrgGraphIssues(rendered)
    if (options?.route)
      messages.push(...tracker.check(rendered, options.route()))
    for (const message of messages) {
      if (warned.has(message))
        continue
      warned.add(message)
      console.warn(`[nuxt-schema-org] ${message}`)
    }
  })
}
