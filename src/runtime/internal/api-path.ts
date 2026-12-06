import { apiBase } from '#content/manifest'

/**
 * Read the collection name from the path of an internal content route,
 * such as `<apiBase>/<collection>/query`. The path must not include `app.baseURL`.
 */
export function getCollectionFromPath(path: string | undefined): string {
  const pathname = (path || '').split('?')[0]!
  const rest = pathname.startsWith(`${apiBase}/`) ? pathname.slice(apiBase.length + 1) : ''
  return rest.split('/')[0] || ''
}
