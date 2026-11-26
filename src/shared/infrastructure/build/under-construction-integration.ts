import { readdir, rm, rmdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { filesToRemove } from './under-construction'

async function listFiles(root: string, rel = ''): Promise<string[]> {
  const entries = await readdir(join(root, rel), { withFileTypes: true })
  const out: string[] = []
  for (const entry of entries) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name
    if (entry.isDirectory()) out.push(...(await listFiles(root, relPath)))
    else out.push(relPath)
  }
  return out
}

async function removeEmptyDirs(dir: string, isRoot = true): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.isDirectory()) await removeEmptyDirs(join(dir, entry.name), false)
  }
  if (!isRoot && (await readdir(dir)).length === 0) await rmdir(dir)
}

export function underConstructionIntegration(enabled: boolean): AstroIntegration {
  return {
    name: 'under-construction',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (!enabled) return
        const root = fileURLToPath(dir)
        const files = await listFiles(root)
        for (const rel of filesToRemove(files)) {
          await rm(join(root, rel), { force: true })
        }
        await removeEmptyDirs(root)
        await writeFile(join(root, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
      },
    },
  }
}
