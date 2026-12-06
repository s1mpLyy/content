import { eventHandler, getRouterParam, setHeader } from 'h3'
import { useStorage } from 'nitropack/runtime'
import { getCollectionFromPath } from '../../internal/api-path'

export default eventHandler(async (event) => {
  const collection = getRouterParam(event, 'collection')! || getCollectionFromPath(event.path)
  setHeader(event, 'Content-Type', 'text/plain')

  const data = await useStorage().getItem(`build:content:database.compressed.mjs`) || ''
  if (data) {
    const lineStart = `export const ${collection} = "`
    const content = String(data).split('\n').find(line => line.startsWith(lineStart))
    if (content) {
      return content
        .substring(lineStart.length, content.length - 1)
    }
  }

  return await import('#content/dump').then(m => m[collection])
})
