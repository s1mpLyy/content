import type { ResolvedCollection } from './collection'

export interface Manifest {
  /**
   * Normalized path prefix of the internal content routes, such as `/__nuxt_content`
   */
  apiBase: string
  checksumStructure: Record<string, string>
  checksum: Record<string, string>
  dump: Record<string, string[]>
  components: string[]
  collections: ResolvedCollection[]
}
