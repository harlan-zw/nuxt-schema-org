import { defineNuxtPlugin, injectHead, useRoute } from 'nuxt/app'
import { warnOnSchemaOrgGraphIssues } from '../utils/dev-validation'
import { initPlugin } from '../utils/shared'

export default defineNuxtPlugin({
  name: 'nuxt-schema-org:init',
  setup(nuxtApp) {
    initPlugin(nuxtApp)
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
