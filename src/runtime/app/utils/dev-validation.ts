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

function hasMainEntity(value: unknown): boolean {
  if (Array.isArray(value))
    return value.some(item => Boolean(item) && typeof item === 'object' && Object.keys(item).length > 0)
  return Boolean(value) && typeof value === 'object' && Object.keys(value).length > 0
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
 * Describes invalid root nodes in a rendered schema.org graph.
 *
 * Checks for:
 * - nodes without `@type` (ignored by search engines)
 * - `FAQPage` nodes without a non-empty `mainEntity`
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
    const id = typeof record['@id'] === 'string' && record['@id'].length > 0
      ? record['@id']
      : '(no @id)'
    const type = record['@type']
    if (!hasValidType(type)) {
      messages.push('@graph' in record
        ? `Node "${id}" holds a complete JSON-LD document ("@graph"). Pass the items of its "@graph" array to useSchemaOrg() instead.`
        : `Node "${id}" has no "@type", so search engines ignore it. Add "@type", or build it with a define function such as defineLocalBusiness().`)
      continue
    }
    if (hasTypeValue(type, 'FAQPage') && !hasMainEntity(record.mainEntity)) {
      messages.push(`FAQPage "${id}" has no mainEntity. Add Question nodes with defineQuestion().`)
    }
  }
  return messages
}

/**
 * Tracks rendered `@id -> { name, route }` across SSR dev requests in a bounded
 * LRU map and warns once per `@id` when two different routes emit different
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
        if (!id || !name)
          continue

        const lang = extractLanguage(record.inLanguage) || graphLang
        const key = lang
          ? `${id}\0${lang}`
          : id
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
        if (warnedIds.has(id))
          continue

        if (warnedIds.size >= maxEntries) {
          const oldestWarned = warnedIds.values().next().value
          if (oldestWarned !== undefined)
            warnedIds.delete(oldestWarned)
        }
        warnedIds.add(id)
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
