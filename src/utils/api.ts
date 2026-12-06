import { withLeadingSlash, withoutTrailingSlash } from 'ufo'

export const DEFAULT_API_BASE = '/__nuxt_content'

/**
 * Normalize the `apiBase` module option to a path with a leading slash and no trailing slash.
 */
export function normalizeApiBase(apiBase?: string): string {
  const base = withoutTrailingSlash(withLeadingSlash((apiBase || '').trim()))
  return base === '/' ? DEFAULT_API_BASE : base
}
