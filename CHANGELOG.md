## 7.2.0

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.1.3...v7.2.0)

- Set the new `tagPosition` option to move the JSON-LD script. The default is `'bodyClose'`. Set `'head'` to render it in `<head>`. Thanks [@trongcong](https://github.com/trongcong). [#228](https://github.com/harlan-zw/nuxt-schema-org/pull/228)
- A `site.twitter` URL stays as written in identity `sameAs`. A handle still becomes a twitter.com URL. Duplicate profiles are skipped. [#233](https://github.com/harlan-zw/nuxt-schema-org/pull/233)
- Docs for JSON-LD placement, SSR and identity examples match the module. [#234](https://github.com/harlan-zw/nuxt-schema-org/pull/234), [#239](https://github.com/harlan-zw/nuxt-schema-org/pull/239)

## 7.1.3

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.1.2...v7.1.3)

- Resolve identity types when a custom `@type` is configured and keep every entry of an identity `type` array. [#224](https://github.com/harlan-zw/nuxt-schema-org/pull/224)
- Update `WebPage` `url` on client-side navigation and guard async meta patches against stale navigations. [#223](https://github.com/harlan-zw/nuxt-schema-org/pull/223)
- Correct "property" pluralization in the DevTools schema validator summary. [#222](https://github.com/harlan-zw/nuxt-schema-org/pull/222)

## 7.1.2

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.1.1...v7.1.2)

- Skip default Schema.org graph registration on Nuxt error pages and restore defaults after client `clearError()` recovery. [#219](https://github.com/harlan-zw/nuxt-schema-org/pull/219)

## 7.1.1

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.1.0...v7.1.1)

- Keep the locale WebSite ID and URL when customizing its name or description with `defineWebSite()`. This keeps the WebPage linked to the right WebSite. [#215](https://github.com/harlan-zw/nuxt-schema-org/pull/215)

## 7.1.0

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.0.1...v7.1.0)

- Import the Nuxt Content schema helpers from `nuxt-schema-org/content/valibot` if your collections use Valibot. [#210](https://github.com/harlan-zw/nuxt-schema-org/pull/210)
- Set `schemaOrg.excludeWorkTranslationLocales` to omit selected locale codes from automatic `workTranslation` links. [#205](https://github.com/harlan-zw/nuxt-schema-org/pull/205)
- Keep existing social profile links when adding the site’s Twitter profile. [#204](https://github.com/harlan-zw/nuxt-schema-org/pull/204)
- Skip self-referencing `workTranslation` links with the i18n `no_prefix` strategy. [#192](https://github.com/harlan-zw/nuxt-schema-org/pull/192)
- Generated Schema.org IDs that use a counter now include the page URL. Explicit IDs keep their current URLs. [Unhead #1077](https://github.com/unjs/unhead/pull/1077)
- If your project pins `unhead` or `@unhead/vue` directly, update it to 3.5.0 or later in the 3.x series. [#212](https://github.com/harlan-zw/nuxt-schema-org/pull/212)
- Require Site Config 5.0.4 or later in the 5.x series.

## 7.0.1

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v7.0.0...v7.0.1)

- fix: stop writing into frozen site config objects (#189) ([d0ca863](https://github.com/harlan-zw/nuxt-schema-org/commit/d0ca863abc588e8d1b340af6bb041cea6f3e4528))

## 7.0.0

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.4.3...v7.0.0)

- docs: add the module icon and unify the README badges (#171) ([c0ed31b](https://github.com/harlan-zw/nuxt-schema-org/commit/c0ed31ba752a89d91af970519ecdeab435cea87a))
- feat!: require Nuxt 4.6 and drop Unhead 2 compatibility (#170) ([bf70be3](https://github.com/harlan-zw/nuxt-schema-org/commit/bf70be363f1a332d143f3a82110f15cbe4d0eeae))
- chore: schedule weekly package maintenance (#172) ([b1807be](https://github.com/harlan-zw/nuxt-schema-org/commit/b1807be43815a577f4d4bdd3bf7884b4fbdfacc8))
- fix: tree-shake auto-imported composables on the client (#175) ([895b996](https://github.com/harlan-zw/nuxt-schema-org/commit/895b99659f077dc1455ec2f799ce1a8096d8da15))
- fix(content): preserve nullable schema properties (#176) ([40000a6](https://github.com/harlan-zw/nuxt-schema-org/commit/40000a6144751b065ede71004e864392931770be))
- test(unit): justify runtime source read in build-warnings test (#178) ([87c46b9](https://github.com/harlan-zw/nuxt-schema-org/commit/87c46b9fe568bf86f13dc207c8cb00ad9d51ac91))
- docs(schema-org): separate validation from search appearance (#179) ([3e066f4](https://github.com/harlan-zw/nuxt-schema-org/commit/3e066f4f517045ba03e6885b7f3725c14d47b1ab))
- fix(skills): align metadata with the Agent Skills spec (#180) ([4446605](https://github.com/harlan-zw/nuxt-schema-org/commit/44466053570c1738fa48929e892fbfdb8036c45f))
- fix: declare site config as a native module dependency (#181) ([7c93339](https://github.com/harlan-zw/nuxt-schema-org/commit/7c93339a8cca4f7a4221e26127d8c281f47dd1b6))
- feat!: drop Nuxt Content v2 support (#182) ([cc75cfd](https://github.com/harlan-zw/nuxt-schema-org/commit/cc75cfd9fb40522a2f921ecdb0ae48a9481ed32f))
- docs: add the v7 release page and Nuxt SEO v6 launch notes (#183) ([361646b](https://github.com/harlan-zw/nuxt-schema-org/commit/361646bf5b5a1358c7cc5e6a7a09b0c7d33016d3))
- ci: let the reusable workflow skip docs-only jobs (#185) ([8bd0034](https://github.com/harlan-zw/nuxt-schema-org/commit/8bd0034fa23f78010f7be30235eed5980a3b9999))

## 6.4.3

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.4.2...v6.4.3)

- chore(ci): remove the docs deploy dispatch (#167) ([f5f088a](https://github.com/harlan-zw/nuxt-schema-org/commit/f5f088a07c77b4c4d06a07ffddae59b545a261e7))
- fix(nitro): support Nuxt 5 vendor bundling (#168) ([fcaa1f8](https://github.com/harlan-zw/nuxt-schema-org/commit/fcaa1f80a4dd95d5b995f808a0fcdb2f47cbaabe))

## 6.4.2

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.4.1...v6.4.2)

- fix(i18n): let page meta description reach the WebPage (#165) ([8a5b7a8](https://github.com/harlan-zw/nuxt-schema-org/commit/8a5b7a80c03e15773cffab91a015fb20e5311e5e))

## 6.4.0

[Compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.3.2...v6.4.0)

- fix(i18n): keep defineWebPage input a plain object (#156) ([d2713a0](https://github.com/harlan-zw/nuxt-schema-org/commit/d2713a0a41ddcd961eeea4ec45e82448a4c8ff6e))
- feat: warn in dev when a schema.org node has no @type (#157) ([f3825c9](https://github.com/harlan-zw/nuxt-schema-org/commit/f3825c9227d32ae99aa70e780a0f9ee2dd43e12a))

# Changelog


## v6.3.1...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.3.1...main)

### 🩹 Fixes

- **i18n:** Resolve canonical website translation IDs ([#153](https://github.com/harlan-zw/nuxt-schema-org/pull/153))

### 🏡 Chore

- **ci:** Allow manual nightly recovery ([#154](https://github.com/harlan-zw/nuxt-schema-org/pull/154))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.3.0...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.3.0...main)

### 🩹 Fixes

- Pass nuxtApp to injectHead in init plugin ([#152](https://github.com/harlan-zw/nuxt-schema-org/pull/152))

### ❤️ Contributors

- Noah Sturis ([@nsturis](https://github.com/nsturis))

## v6.2.9...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.9...main)

### 🚀 Enhancements

- First-party comark-content support ([#151](https://github.com/harlan-zw/nuxt-schema-org/pull/151))

### 🏡 Chore

- Sync ([4a9547e](https://github.com/harlan-zw/nuxt-schema-org/commit/4a9547e))
- Avoid `__dirname` in shipped devtools layer config ([#149](https://github.com/harlan-zw/nuxt-schema-org/pull/149))
- Adopt eslint-plugin-harlanzw base config ([#150](https://github.com/harlan-zw/nuxt-schema-org/pull/150))
- Sync ([11f0802](https://github.com/harlan-zw/nuxt-schema-org/commit/11f0802))
- Sync ([cea1c59](https://github.com/harlan-zw/nuxt-schema-org/commit/cea1c59))
- Sync ([be835bc](https://github.com/harlan-zw/nuxt-schema-org/commit/be835bc))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))
- Daniel Roe ([@danielroe](https://github.com/danielroe))

## v6.2.8...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.8...main)

### 🚀 Enhancements

- **ci:** Add package size reporting ([#144](https://github.com/harlan-zw/nuxt-schema-org/pull/144))

### 🩹 Fixes

- Support Nitro 3 runtime imports ([#143](https://github.com/harlan-zw/nuxt-schema-org/pull/143))
- Use shared Nitro fetch alias ([#145](https://github.com/harlan-zw/nuxt-schema-org/pull/145))
- **i18n:** Preserve identity links on locale homepages ([#146](https://github.com/harlan-zw/nuxt-schema-org/pull/146))
- Accept computed schema arrays ([#148](https://github.com/harlan-zw/nuxt-schema-org/pull/148))

### 🏡 Chore

- Bump deps ([368a0ef](https://github.com/harlan-zw/nuxt-schema-org/commit/368a0ef))
- Restore canonical i18n domain URLs ([#147](https://github.com/harlan-zw/nuxt-schema-org/pull/147))
- Bump deps ([2c5a5ac](https://github.com/harlan-zw/nuxt-schema-org/commit/2c5a5ac))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.7...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.7...main)

### 🩹 Fixes

- Avoid undefined schema plugin import ([#141](https://github.com/harlan-zw/nuxt-schema-org/pull/141))

### 🏡 Chore

- Code cleanup sweep ([#135](https://github.com/harlan-zw/nuxt-schema-org/pull/135))
- Adopt nuxtseo-shared 5.3.4 APIs ([0811ac8](https://github.com/harlan-zw/nuxt-schema-org/commit/0811ac8))
- Adopt nuxtseo-shared 5.3.4 APIs ([#136](https://github.com/harlan-zw/nuxt-schema-org/pull/136))
- Bump deps ([e1f0631](https://github.com/harlan-zw/nuxt-schema-org/commit/e1f0631))
- Bump deps ([ac50ee7](https://github.com/harlan-zw/nuxt-schema-org/commit/ac50ee7))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.6...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.6...main)

### 🩹 Fixes

- Broken plugin order ([9cb81aa](https://github.com/harlan-zw/nuxt-schema-org/commit/9cb81aa))

### 🏡 Chore

- Bump deps ([da5188d](https://github.com/harlan-zw/nuxt-schema-org/commit/da5188d))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.5...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.5...main)

### 🩹 Fixes

- Broken bundle ([821272c](https://github.com/harlan-zw/nuxt-schema-org/commit/821272c))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.4...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.4...main)

### 🏡 Chore

- Bump deps ([53e596b](https://github.com/harlan-zw/nuxt-schema-org/commit/53e596b))
- Type ([7e2f207](https://github.com/harlan-zw/nuxt-schema-org/commit/7e2f207))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.3...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.3...main)

### 📖 Documentation

- Content audit sweep (grammar, links, structure) ([#133](https://github.com/harlan-zw/nuxt-schema-org/pull/133))

### 🏡 Chore

- Bumpo deps ([6877a5e](https://github.com/harlan-zw/nuxt-schema-org/commit/6877a5e))
- Bumpo deps ([7355028](https://github.com/harlan-zw/nuxt-schema-org/commit/7355028))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.2...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.2...main)

### 🩹 Fixes

- **i18n:** Resolve default locale ids from code ([#132](https://github.com/harlan-zw/nuxt-schema-org/pull/132))

### 🏡 Chore

- Bump ([c458dbd](https://github.com/harlan-zw/nuxt-schema-org/commit/c458dbd))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.2.1...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.2.1...main)

### 🔥 Performance

- **devtools:** Move nuxtseo-layer-devtools to dev dep ([#128](https://github.com/harlan-zw/nuxt-schema-org/pull/128))

### 🩹 Fixes

- Export schema-org v2 vue helpers ([#130](https://github.com/harlan-zw/nuxt-schema-org/pull/130))

### 🏡 Chore

- Bump deps ([07ec035](https://github.com/harlan-zw/nuxt-schema-org/commit/07ec035))
- Bump ([c938ea0](https://github.com/harlan-zw/nuxt-schema-org/commit/c938ea0))
- Bump deps ([8b90c61](https://github.com/harlan-zw/nuxt-schema-org/commit/8b90c61))
- Bump ([342ab34](https://github.com/harlan-zw/nuxt-schema-org/commit/342ab34))

### 🤖 CI

- Bump pnpm/action-setup to v6 (Node 24 runtime) ([198a2f0](https://github.com/harlan-zw/nuxt-schema-org/commit/198a2f0))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.1.3...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.1.3...main)

### 🚀 Enhancements

- **devtools:** Ship devtools as a layer ([#123](https://github.com/harlan-zw/nuxt-schema-org/pull/123))

### 🩹 Fixes

- Inline v2 schema-org copy to survive prod dependency trace ([#122](https://github.com/harlan-zw/nuxt-schema-org/pull/122))
- Vendor `@unhead/schema-org` majors, drop npm-alias dep ([#126](https://github.com/harlan-zw/nuxt-schema-org/pull/126))

### 🏡 Chore

- Bump ([0130f70](https://github.com/harlan-zw/nuxt-schema-org/commit/0130f70))
- **devtools:** Crash ([75e0881](https://github.com/harlan-zw/nuxt-schema-org/commit/75e0881))
- Bump ([db6ddae](https://github.com/harlan-zw/nuxt-schema-org/commit/db6ddae))
- Bump ([38c0d65](https://github.com/harlan-zw/nuxt-schema-org/commit/38c0d65))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.1.2...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.1.2...main)

### 🩹 Fixes

- Prefer nitro unhead for schema-org vendor ([#121](https://github.com/harlan-zw/nuxt-schema-org/pull/121))
- Serialize schema org identity config ([#120](https://github.com/harlan-zw/nuxt-schema-org/pull/120))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.1.0...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.1.0...main)

### 🩹 Fixes

- Align @unhead/schema-org major with host unhead ([#114](https://github.com/harlan-zw/nuxt-schema-org/pull/114), [#115](https://github.com/harlan-zw/nuxt-schema-org/pull/115))

### 🏡 Chore

- Bump ([fadf156](https://github.com/harlan-zw/nuxt-schema-org/commit/fadf156))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.0.4...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.0.4...main)

### 🚀 Enhancements

- Support Unhead Vue v3 ([#113](https://github.com/harlan-zw/nuxt-schema-org/pull/113))

### 🩹 Fixes

- Move devtools-only deps to devDependencies ([db42719](https://github.com/harlan-zw/nuxt-schema-org/commit/db42719))

### 🏡 Chore

- Sync ([fb21238](https://github.com/harlan-zw/nuxt-schema-org/commit/fb21238))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.0.3...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.0.3...main)

### 🩹 Fixes

- **devtools:** Refine ([774c874](https://github.com/harlan-zw/nuxt-schema-org/commit/774c874))

### 🏡 Chore

- Bump deps ([49fbd38](https://github.com/harlan-zw/nuxt-schema-org/commit/49fbd38))
- Bump deps ([ecfaf85](https://github.com/harlan-zw/nuxt-schema-org/commit/ecfaf85))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.0.2...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.0.2...main)

### 🏡 Chore

- Bump ([de281ac](https://github.com/harlan-zw/nuxt-schema-org/commit/de281ac))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.0.1...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.0.1...main)

### 🏡 Chore

- Bump ([e7e5968](https://github.com/harlan-zw/nuxt-schema-org/commit/e7e5968))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v6.0.0...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v6.0.0...main)

### 🩹 Fixes

- **devtools:** Label module ([3dc1f67](https://github.com/harlan-zw/nuxt-schema-org/commit/3dc1f67))

### 🏡 Chore

- Examples ([ed7b1e5](https://github.com/harlan-zw/nuxt-schema-org/commit/ed7b1e5))
- Lint ([af01a20](https://github.com/harlan-zw/nuxt-schema-org/commit/af01a20))
- Lint ([909610b](https://github.com/harlan-zw/nuxt-schema-org/commit/909610b))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v5.0.10...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v5.0.10...main)

### 🚀 Enhancements

- **content:** Add `defineSchemaOrgSchema()` composable ([#110](https://github.com/harlan-zw/nuxt-schema-org/pull/110))

### 🩹 Fixes

- **docs:** Fix broken code-block in setup-identity guide ([#99](https://github.com/harlan-zw/nuxt-schema-org/pull/99))
- Dispose reactive scopes after SSR to prevent memory leak ([#107](https://github.com/harlan-zw/nuxt-schema-org/pull/107))
- **useSchemaOrg:** Preserve Nuxt context when resolving computed refs ([#109](https://github.com/harlan-zw/nuxt-schema-org/pull/109))
- Ensure all defineXYZ helpers respect app.baseUrl for @id ([#108](https://github.com/harlan-zw/nuxt-schema-org/pull/108))
- **devtools:** Clean up UI ([dede404](https://github.com/harlan-zw/nuxt-schema-org/commit/dede404))

### 💅 Refactors

- Migrate to nuxtseo-shared ([#111](https://github.com/harlan-zw/nuxt-schema-org/pull/111))

### 📖 Documentation

- Fix wrong descriptions and add schema validator links ([#97](https://github.com/harlan-zw/nuxt-schema-org/pull/97))
- Improve content quality from audit ([#98](https://github.com/harlan-zw/nuxt-schema-org/pull/98))
- Fix internal links to use correct paths ([#100](https://github.com/harlan-zw/nuxt-schema-org/pull/100))
- Add skilld agent skill snippet ([#101](https://github.com/harlan-zw/nuxt-schema-org/pull/101))
- Add skilld snippet to installation docs ([#102](https://github.com/harlan-zw/nuxt-schema-org/pull/102))
- Add i18n guide for per-locale schema descriptions ([#106](https://github.com/harlan-zw/nuxt-schema-org/pull/106))
- Fix broken Unhead links and incorrect hook type ([#93](https://github.com/harlan-zw/nuxt-schema-org/pull/93))

### 🏡 Chore

- Sync ([f8759ed](https://github.com/harlan-zw/nuxt-schema-org/commit/f8759ed))
- Build err ([b37114c](https://github.com/harlan-zw/nuxt-schema-org/commit/b37114c))
- Build err ([da80b70](https://github.com/harlan-zw/nuxt-schema-org/commit/da80b70))
- Build err ([fb2190d](https://github.com/harlan-zw/nuxt-schema-org/commit/fb2190d))
- Build err ([a28263d](https://github.com/harlan-zw/nuxt-schema-org/commit/a28263d))
- Build err ([573541d](https://github.com/harlan-zw/nuxt-schema-org/commit/573541d))
- Build err ([3e6419a](https://github.com/harlan-zw/nuxt-schema-org/commit/3e6419a))
- Build err ([ded79e4](https://github.com/harlan-zw/nuxt-schema-org/commit/ded79e4))
- Build err ([ee0bdff](https://github.com/harlan-zw/nuxt-schema-org/commit/ee0bdff))
- Build err ([e8ec269](https://github.com/harlan-zw/nuxt-schema-org/commit/e8ec269))
- Sync ([9034c33](https://github.com/harlan-zw/nuxt-schema-org/commit/9034c33))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v5.0.9...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v5.0.9...main)

### 🩹 Fixes

- **content:** Optional `zod` peer dependency ([b9987d7](https://github.com/harlan-zw/nuxt-schema-org/commit/b9987d7))

### 📖 Documentation

- Correct link going nowhere ([#92](https://github.com/harlan-zw/nuxt-schema-org/pull/92))
- Fix Nuxt badge icon ([#95](https://github.com/harlan-zw/nuxt-schema-org/pull/95))

### 🏡 Chore

- **ci:** Sync ([02df075](https://github.com/harlan-zw/nuxt-schema-org/commit/02df075))
- Bump deps ([060b8a1](https://github.com/harlan-zw/nuxt-schema-org/commit/060b8a1))
- Sync ([4132a59](https://github.com/harlan-zw/nuxt-schema-org/commit/4132a59))
- Sync ([73c106b](https://github.com/harlan-zw/nuxt-schema-org/commit/73c106b))
- Type ([f68e26d](https://github.com/harlan-zw/nuxt-schema-org/commit/f68e26d))
- Type ([5cbb4f9](https://github.com/harlan-zw/nuxt-schema-org/commit/5cbb4f9))
- Sync test ([29533be](https://github.com/harlan-zw/nuxt-schema-org/commit/29533be))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))
- IO-Fire ([@IO-Fire](https://github.com/IO-Fire))
- Alexandru Ungureanu <git@ungu.info>

## v5.0.8...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v5.0.8...main)

### 🏡 Chore

- Skip git checks ([4f717c0](https://github.com/harlan-zw/nuxt-schema-org/commit/4f717c0))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v5.0.7...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v5.0.7...main)

### 🩹 Fixes

- Broken `dist` publishing ([506a4df](https://github.com/harlan-zw/nuxt-schema-org/commit/506a4df))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

## v5.0.6...main

[compare changes](https://github.com/harlan-zw/nuxt-schema-org/compare/v5.0.6...main)

### 🩹 Fixes

- NPM trusted publishing ([8885d9b](https://github.com/harlan-zw/nuxt-schema-org/commit/8885d9b))
- Explicit `moduleDependencies` ([3d5ba02](https://github.com/harlan-zw/nuxt-schema-org/commit/3d5ba02))
- Nuxt Content v3.7 compatibility ([2f8455b](https://github.com/harlan-zw/nuxt-schema-org/commit/2f8455b))

### 🏡 Chore

- Type issues ([4af1def](https://github.com/harlan-zw/nuxt-schema-org/commit/4af1def))

### ❤️ Contributors

- Harlan Wilton ([@harlan-zw](https://github.com/harlan-zw))

