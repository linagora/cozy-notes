import get from 'lodash/get'

import sharing from 'cozy-sharing/locales/en.json'

import notes from '../../src/locales/en.json'

/** Use the English dictionaries loaded by the app and its sharing dialog. */
export const t = (key: string): string => {
  const prefix = 'cozy-sharing:'
  const value = key.startsWith(prefix)
    ? get(sharing, key.slice(prefix.length))
    : get(notes, key)
  if (typeof value !== 'string') throw new Error(`Missing translation: ${key}`)
  return value
}
