import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * La animación de altura (global.css) necesita que todo el contenido de un `<details>` vaya dentro de un único
 * `.desplegable`: sin él, abre y cierra de golpe. Se comprueba sobre `dist/`.
 */
const dist = join(process.cwd(), 'dist')
const paginas = existsSync(dist)
  ? readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'))
  : []

describe.skipIf(paginas.length === 0)('desplegables (dist/)', () => {
  it('el contenido de cada `details` va en un `.desplegable`', () => {
    let total = 0
    for (const archivo of paginas) {
      const html = readFileSync(join(dist, archivo), 'utf8')
      for (const [, tras] of html.matchAll(/<details[^>]*>[\s\S]*?<\/summary>([\s\S]*?)<\/details>/g)) {
        total += 1
        expect(tras.trim(), archivo).toMatch(/^<div class="desplegable[ "][\s\S]*<\/div>$/)
      }
    }
    expect(total).toBeGreaterThan(0)
  })
})
