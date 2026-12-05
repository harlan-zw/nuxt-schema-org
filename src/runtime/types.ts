import type { ModuleOptions } from '../module'

export type ModuleRuntimeConfig = Pick<ModuleOptions, 'scriptAttributes' | 'tagPosition' | 'reactive' | 'minify' | 'identity' | 'excludeWorkTranslationLocales'> & { version: string }

export interface UnheadAugmentation<T> {
  script: { nodes: T }
}
