import { defineNuxtPlugin, injectHead, useRoute } from 'nuxt/app'
import { warnOnSchemaOrgGraphIssues } from '../../utils/dev-validation'
import { initSchemaOrgHead } from '../../utils/shared'

export default defineNuxtPlugin({
  name: 'nuxt-schema-org:init',
  // @ts-expect-error untyped
  dependsOn: ['i18n:plugin'],
  setup(nuxtApp) {
    initSchemaOrgHead(nuxtApp)
    if (import.meta.dev) {
      const route = useRoute()
      warnOnSchemaOrgGraphIssues(injectHead(nuxtApp), {
        route: import.meta.server
          ? () => route?.path
          : undefined,
      })
    }
  },
})
