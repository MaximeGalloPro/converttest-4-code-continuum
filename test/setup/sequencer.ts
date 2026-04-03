import { BaseSequencer } from 'vitest/node'
import type { WorkspaceSpec } from 'vitest/node'

/**
 * Custom sequencer that ensures non-admin tests run before admin tests.
 * This prevents admin destructive operations (delete posts) from breaking blog tests.
 */
export default class CustomSequencer extends BaseSequencer {
  override async sort(files: WorkspaceSpec[]): Promise<WorkspaceSpec[]> {
    return [...files].sort((a, b) => {
      const aPath = a.moduleId
      const bPath = b.moduleId
      const aIsAdmin = aPath.includes('/admin/')
      const bIsAdmin = bPath.includes('/admin/')
      if (aIsAdmin && !bIsAdmin) return 1
      if (!aIsAdmin && bIsAdmin) return -1
      return aPath.localeCompare(bPath)
    })
  }
}
