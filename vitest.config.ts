import { defineConfig } from 'vitest/config'
import swc from 'unplugin-swc'
import { BaseSequencer } from 'vitest/node'
import type { WorkspaceSpec } from 'vitest/node'

/**
 * Custom sequencer: runs non-admin tests before admin tests
 * so admin destructive operations don't break blog tests.
 */
class CustomSequencer extends BaseSequencer {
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

export default defineConfig({
  plugins: [
    swc.vite({
      module: { type: 'es6' },
      jsc: {
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
        transform: {
          decoratorMetadata: true,
          legacyDecorator: true,
        },
        target: 'es2022',
      },
    }),
  ],
  test: {
    globals: true,
    environment: 'node',
    root: './',
    include: ['test/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
    globalSetup: './test/setup/global-setup.ts',
    // DATABASE_URL vient de l'environnement Docker (Postgres)
    fileParallelism: false,
    sequence: {
      sequencer: CustomSequencer,
    },
  },
})
