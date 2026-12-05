import type { SchemaOrgNodeDefinition } from '@unhead/schema-org'
import type { useSchemaOrg as _useSchemaOrg } from '@unhead/schema-org/vue'
import type { ActiveHeadEntry, Script, UseHeadInput } from '@unhead/vue'
import type { TagPosition } from 'unhead/types'
import type { InjectionKey, MaybeRef } from 'vue'
import { useHead, useNuxtApp } from 'nuxt/app'
import { inject, isRef, toValue } from 'vue'
import { useSchemaOrgConfig } from '../utils/config'

type Input = MaybeRef<Parameters<typeof _useSchemaOrg>[0]>

export const localeWebsiteUrlKey: InjectionKey<() => string> = Symbol('schema-org:locale-website-url')

function localizeWebsiteNode(node: unknown, siteUrl: () => string): unknown {
  if (isRef(node) || typeof node === 'function')
    return () => localizeWebsiteNode(toValue(node), siteUrl)
  if (!node || typeof node !== 'object' || !('_resolver' in node))
    return node

  const defaults = (node._resolver as SchemaOrgNodeDefinition | undefined)?.defaults
  if (typeof defaults !== 'object' || defaults?.['@type'] !== 'WebSite')
    return node
  if ('@id' in node && node['@id'] != null)
    return node

  // Give implicit WebSite overrides the same identity as the locale default.
  // Otherwise Unhead merges by fragment and the inferred host URL wins.
  const { url = siteUrl } = node as { url?: unknown }
  return {
    ...node,
    '@id': () => `${siteUrl()}#website`,
    'url': url,
  }
}

export interface UseSchemaOrgOptions {
  /**
   * Where to render the Schema.org `<script>` tag, overriding the `tagPosition` module option.
   *
   * All `useSchemaOrg()` calls on a page share one graph tag and the position of the last
   * registered call is used, including calls that don't set one (they use the module option).
   * A component calling `useSchemaOrg()` after the page can therefore undo the override.
   */
  tagPosition?: TagPosition['tagPosition']
}

export function useSchemaOrg<T extends Input>(input: T, options: UseSchemaOrgOptions = {}): ActiveHeadEntry<UseHeadInput> | undefined {
  const config = useSchemaOrgConfig()
  const nuxtApp = useNuxtApp()
  // When input is a ref (e.g. a computed), it needs special handling so the
  // Nuxt context is available wherever it is evaluated, and so unhead can read
  // it (unhead resolves function values on the `nodes` prop but does not unwrap
  // refs there).
  // On the server the value is resolved eagerly here in setup, where the Nuxt
  // context is active: SSR renders once so no reactivity is needed, and unhead
  // runs head resolution outside the Nuxt context (where useNuxtApp() throws).
  // On the client it stays a getter wrapped in runWithContext, which restores
  // the context synchronously when unhead re-evaluates it outside of setup.
  // This fixes "useNuxtApp() called outside of setup" errors. See #105.
  let nodes: unknown = input
  if (isRef(input)) {
    nodes = import.meta.server
      ? toValue(input)
      : () => nuxtApp.runWithContext(() => toValue(input))
  }
  const localeWebsiteUrl = nuxtApp.vueApp.runWithContext(() => inject(localeWebsiteUrlKey, undefined))
  if (localeWebsiteUrl) {
    const sourceNodes = nodes
    // Let Unhead track the reactive array and its nodes before copying overrides.
    nodes = () => {
      const value = toValue(sourceNodes)
      return Array.isArray(value)
        ? value.map(node => localizeWebsiteNode(node, localeWebsiteUrl))
        : localizeWebsiteNode(value, localeWebsiteUrl)
    }
  }
  const script: Script = {
    type: 'application/ld+json',
    key: 'schema-org-graph',
    // @ts-expect-error untyped
    nodes,
    tagPriority: 'high',
    ...(options.tagPosition
      ? { tagPosition: options.tagPosition }
      : {}),
    ...config.scriptAttributes,
  }
  // dev always needs it for the overlay; server doesn't need the direct
  // composable as the plugin is already registered; client only when reactive
  if (import.meta.dev || import.meta.server || config?.reactive) {
    return useHead({
      script: [script],
    })
  }
}
