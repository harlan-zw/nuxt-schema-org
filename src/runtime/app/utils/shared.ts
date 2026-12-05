import type { MetaInput as _MetaInput, MetaInput } from '@unhead/schema-org/vue'
import type { NuxtApp } from 'nuxt/app'
import * as schemaOrgVue from '@unhead/schema-org/vue'
import { resolveSitePath } from 'nuxt-site-config/urls'
import { injectHead, useRoute, useRuntimeConfig } from 'nuxt/app'
import { withTrailingSlash } from 'ufo'
import { toValue, watch } from 'vue'
import {
  useSiteConfig,
} from '#site-config/app/composables/useSiteConfig'
import { createSitePathResolver } from '#site-config/app/composables/utils'
import { useSchemaOrg } from '../composables/useSchemaOrg'
import { useSchemaOrgConfig } from './config'

// The vendored Unhead 3 plugin accepts configuration, metadata, and options.
type SchemaOrgPlugin = (
  config: _MetaInput,
  resolveMeta: undefined,
  options: NonNullable<Parameters<typeof schemaOrgVue.UnheadSchemaOrg>[2]>,
) => ReturnType<typeof schemaOrgVue.UnheadSchemaOrg>

function resolvePathDirect(siteConfig: Record<string, any>, path: string, options: { absolute?: boolean, withBase?: boolean, canonical?: boolean }) {
  const nuxtBase = useRuntimeConfig().app.baseURL || '/'
  return resolveSitePath(path, {
    absolute: options.absolute,
    withBase: options.withBase,
    siteUrl: toValue(siteConfig.url),
    trailingSlash: toValue(siteConfig.trailingSlash),
    base: nuxtBase,
  })
}

export function initPlugin(nuxtApp: NuxtApp) {
  initSchemaOrgMeta(nuxtApp)
  initSchemaOrgHead(nuxtApp)
}

/**
 * Resolve refs and copy plain objects and arrays at every depth.
 *
 * Site config objects are frozen on the server: Nitro deep freezes the shared
 * runtime config that site config reads. Code here, the `schema-org:meta` hook,
 * and unhead write into the result, so it must never share an object with site config.
 */
function resolveSiteConfigValue(value: unknown): any {
  const resolved = toValue(value)
  if (Array.isArray(resolved))
    return resolved.map(resolveSiteConfigValue)
  if (!resolved || typeof resolved !== 'object')
    return resolved
  const proto = Object.getPrototypeOf(resolved)
  if (proto !== Object.prototype && proto !== null)
    return resolved
  const copy: Record<string, any> = {}
  for (const key in resolved)
    copy[key] = resolveSiteConfigValue((resolved as Record<string, unknown>)[key])
  return copy
}

function withoutUrl<T extends { url?: string }>(meta: T): Omit<T, 'url'> {
  const { url: _url, ...rest } = meta
  return rest
}

export function initSchemaOrgMeta(nuxtApp: NuxtApp) {
  const head = injectHead(nuxtApp)
  const route = useRoute()
  const siteConfig = useSiteConfig()

  // on the server, resolve paths directly without creating computed refs to avoid leaking reactive scopes
  const resolveUrl = import.meta.server
    ? (path: string) => resolvePathDirect(siteConfig, path, { canonical: true, absolute: true, withBase: true })
    : createSitePathResolver({ canonical: true, absolute: true, withBase: true })

  function resolveSchemaOrg() {
    const siteConfigResolved: Record<string, any> = {}
    for (const key in siteConfig) {
      if (key.startsWith('_')) {
        continue
      }
      siteConfigResolved[key] = resolveSiteConfigValue(siteConfig[key])
    }
    return {
      ...((route.meta?.schemaOrg as Record<string, any>) || {}),
      ...(siteConfigResolved as Record<string, string>),
      url: toValue(resolveUrl(route.path)),
      host: withTrailingSlash(toValue(resolveUrl('/'))),
      inLanguage: toValue(siteConfigResolved.currentLocale) || toValue(siteConfigResolved.defaultLocale),
      path: route.path,
    } satisfies MetaInput
  }
  // The `schema-org:meta` hook edits the resolved meta in place. It runs here,
  // not as the unhead plugin's meta callback: unhead v3 reads that callback
  // synchronously and ranks it below this template param.
  async function resolveSchemaOrgWithHook() {
    const meta = resolveSchemaOrg()
    const url = meta.url
    await nuxtApp.hooks.callHook('schema-org:meta', meta)
    // The route `url` is only a default. Leave it out so unhead can use the
    // page canonical link, and fall back to `host` + `path` without one.
    if (meta.url === url)
      return withoutUrl(meta)
    // Older unhead releases rebuild `url` from `host` and `path`, so a hook `url`
    // alone would be dropped. The hook is the most specific override: its `url`
    // wins over the page canonical link, so derive `host` and `path` from it.
    if (URL.canParse(meta.url)) {
      const parsed = new URL(meta.url)
      meta.host = withTrailingSlash(parsed.origin)
      meta.path = parsed.pathname
    }
    return meta
  }
  const templateParamEntry = head.push({
    templateParams: {
      schemaOrg: withoutUrl(resolveSchemaOrg()),
    },
  })
  let patchId = 0
  const patchTemplateParams = async () => {
    const id = ++patchId
    const schemaOrg = await resolveSchemaOrgWithHook()
    if (id !== patchId)
      return
    templateParamEntry.patch({
      templateParams: { schemaOrg },
    })
  }
  // `app:created` fires after every plugin, so hooks that user plugins register are in place
  nuxtApp.hooks.hookOnce('app:created', patchTemplateParams)
  // only watch on the client to avoid leaking reactive scopes during SSR
  if (import.meta.client) {
    watch(() => siteConfig, patchTemplateParams, { deep: true })
    // `path` and the route meta are read once above, so client-side navigation needs a new patch
    watch(() => route.path, patchTemplateParams)
  }
}

export function initSchemaOrgHead(nuxtApp: NuxtApp) {
  const head = injectHead(nuxtApp)
  const config = useSchemaOrgConfig()
  const siteConfig = useSiteConfig()
  const schemaOrgPlugin = schemaOrgVue.UnheadSchemaOrg as SchemaOrgPlugin
  head.use(
    schemaOrgPlugin({
      tagPosition: config.tagPosition === 'head'
        ? 'head'
        : undefined,
    } as _MetaInput, undefined, {
      minify: config.minify,
      trailingSlash: siteConfig.trailingSlash,
    }),
  )
}

export function maybeAddIdentitySchemaOrg() {
  const config = useSchemaOrgConfig()
  const siteConfig = useSiteConfig({
    resolveRefs: true,
  })
  if (config.identity || siteConfig.identity) {
    const identity = config.identity || siteConfig.identity
    let identityPayload: Record<string, any> = {
      name: () => toValue(siteConfig.name),
      url: () => toValue(siteConfig.url),
    }
    // map the identity type to its schema.org resolver; defineX sets the
    // `#identity` @id so WebSite/WebPage etc. can reference it as publisher/about.
    const identityDefines: Record<string, (input: any) => any> = {
      organization: schemaOrgVue.defineOrganization,
      person: schemaOrgVue.definePerson,
      localbusiness: schemaOrgVue.defineLocalBusiness,
    }
    const toTypes = (value: unknown) => [value].flat().filter((t): t is string => typeof t === 'string')
    // in an array such as `['Organization', 'LocalBusiness']`, the last known entry is the most specific
    const findKnownType = (types: string[]) => types.findLast(t => Object.hasOwn(identityDefines, t.toLowerCase()))
    let identityType: string | undefined
    if (typeof identity !== 'string') {
      // unhead writes into nested values, such as `sameAs`, so copy them out of site config
      identityPayload = {
        ...identityPayload,
        ...resolveSiteConfigValue(identity),
      }
      const types = toTypes(identity.type)
      // `type` picks the resolver. Without one, fall back to a known `@type`.
      identityType = findKnownType(types) ?? findKnownType(toTypes(identity['@type']))
      // keep every entry of a `type` array, such as `['LocalBusiness', 'Restaurant']`, in the output `@type`
      if (Array.isArray(identity.type)) {
        const merged = new Set(toTypes(identityPayload['@type']))
        types.forEach(t => merged.add(t))
        identityPayload['@type'] = [...merged]
      }
      // Remove type from object to avoid invalid markup
      delete identityPayload.type
    }
    else {
      identityType = identity
    }
    if (siteConfig.twitter) {
      // without the @
      const id = siteConfig.twitter.startsWith('@')
        ? siteConfig.twitter.slice(1)
        : siteConfig.twitter
      const existing = [identityPayload.sameAs].flat().filter(Boolean)
      identityPayload.sameAs = [
        ...new Set([...existing, `https://twitter.com/${id}`]),
      ]
    }
    const identityKey = identityType?.toLowerCase()
    const defineIdentity = (identityKey && Object.hasOwn(identityDefines, identityKey) && identityDefines[identityKey]) || schemaOrgVue.defineOrganization
    useSchemaOrg([
      defineIdentity(identityPayload),
    ])
  }
}
