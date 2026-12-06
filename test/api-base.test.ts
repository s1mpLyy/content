// @vitest-environment node

import fs from 'node:fs/promises'
import { createResolver } from '@nuxt/kit'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, test } from 'vitest'
import { decompressSQLDump } from '../src/runtime/internal/dump'

const resolver = createResolver(import.meta.url)

async function cleanup() {
  await fs.rm(resolver.resolve('./fixtures/basic-production/node_modules'), { recursive: true, force: true })
  await fs.rm(resolver.resolve('./fixtures/basic-production/.nuxt'), { recursive: true, force: true })
  await fs.rm(resolver.resolve('./fixtures/basic-production/.data'), { recursive: true, force: true })
}

await cleanup()
afterAll(async () => {
  await cleanup()
})

await setup({
  rootDir: resolver.resolve('./fixtures/basic-production'),
  dev: false,
  nuxtConfig: {
    // @ts-expect-error - module option is not typed in the test context
    content: { apiBase: '/_content/docs/' },
  },
})

describe('custom `apiBase`', () => {
  test('serves the collection dump under the custom base', async () => {
    const dump = await $fetch<string>('/_content/docs/content/sql_dump.txt', { responseType: 'text' })
    const statements = await decompressSQLDump(dump)
    expect(statements.some(statement => statement.includes('Home page'))).toBe(true)
  })

  test('serves queries under the custom base', async () => {
    const rows = await $fetch<Array<{ title: string }>>('/_content/docs/content/query', {
      method: 'POST',
      body: { sql: 'SELECT * FROM _content_content ORDER BY stem ASC' },
    })
    expect(rows.some(row => row.title === 'Home page')).toBe(true)
  })

  test('does not register the default base', async () => {
    const response = await fetch('/__nuxt_content/content/query', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sql: 'SELECT * FROM _content_content ORDER BY stem ASC' }),
    })
    // The SPA fallback can answer any path, so check that no query result came back
    expect(response.headers.get('content-type')).not.toContain('application/json')
  })
})
