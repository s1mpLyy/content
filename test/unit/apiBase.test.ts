import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { H3Event } from 'h3'
import { normalizeApiBase } from '../../src/utils/api'
import { getCollectionFromPath } from '../../src/runtime/internal/api-path'
import { fetchDatabase, fetchQuery } from '../../src/runtime/internal/api'

vi.mock('#content/manifest', () => ({
  apiBase: '/_content/docs',
  checksums: {},
  checksumsStructure: {},
  tables: {},
  default: {},
}))

describe('normalizeApiBase', () => {
  it('defaults to /__nuxt_content', () => {
    expect(normalizeApiBase()).toBe('/__nuxt_content')
    expect(normalizeApiBase('')).toBe('/__nuxt_content')
    expect(normalizeApiBase('/')).toBe('/__nuxt_content')
  })

  it('adds a leading slash and removes the trailing slash', () => {
    expect(normalizeApiBase('_content')).toBe('/_content')
    expect(normalizeApiBase('/_content/')).toBe('/_content')
    expect(normalizeApiBase('/_content/docs/')).toBe('/_content/docs')
  })
})

describe('getCollectionFromPath', () => {
  it('reads the collection after a custom, multi-segment base', () => {
    expect(getCollectionFromPath('/_content/docs/posts/query')).toBe('posts')
    expect(getCollectionFromPath('/_content/docs/posts/sql_dump.txt?v=1')).toBe('posts')
  })

  it('returns an empty string for paths outside the base', () => {
    expect(getCollectionFromPath('/__nuxt_content/posts/query')).toBe('')
    expect(getCollectionFromPath(undefined)).toBe('')
  })
})

describe('fetchContent with a custom apiBase', () => {
  const $fetch = vi.fn().mockResolvedValue([])
  const event = { $fetch, headers: new Headers() } as unknown as H3Event

  beforeEach(() => {
    $fetch.mockClear()
  })

  it('builds the query and dump urls from apiBase', async () => {
    await fetchQuery(event, 'posts', 'SELECT 1')
    await fetchDatabase(event, 'posts')

    expect($fetch.mock.calls[0]![0]).toBe('/_content/docs/posts/query')
    expect($fetch.mock.calls[1]![0]).toBe('/_content/docs/posts/sql_dump.txt')
  })
})
