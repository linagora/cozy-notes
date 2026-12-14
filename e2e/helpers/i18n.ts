import get from 'lodash/get'

import sharing from 'cozy-sharing/locales/en.json'
import dialogs from 'cozy-ui/transpiled/react/CozyDialogs/locales'

import notes from '../../src/locales/en.json'

const libraries: Record<string, object> = {
  'cozy-sharing': sharing,
  'cozy-ui': dialogs.en,
}

/** Use the English dictionaries loaded by the app, cozy-sharing and cozy-ui dialogs. */
export const t = (key: string): string => {
  const [library, path] = key.includes(':') ? key.split(':') : ['', key]
  const value = get(library ? libraries[library] : notes, path)
  if (typeof value !== 'string') throw new Error(`Missing translation: ${key}`)
  return value
}
