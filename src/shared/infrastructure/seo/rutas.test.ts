import { existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getInstrumentosModule } from '@/features/instrumentos/infrastructure/di/instrumentos-container'
import { getServiciosModule } from '@/features/servicios/infrastructure/di/servicios-container'
import { getZonasModule } from '@/features/zonas/infrastructure/di/zonas-container'
import { rutasPublicas } from '@/shared/infrastructure/seo/rutas'

const cargar = async () => {
  const [z, s, i] = await Promise.all([
    getZonasModule().queries.listar(),
    getServiciosModule().queries.listar(),
    getInstrumentosModule().queries.listar(),
  ])
  return rutasPublicas(z, s, i)
}

describe('rutasPublicas', () => {
  it('devuelve las 26 rutas públicas sin barra final (salvo la portada) y sin 404', async () => {
    const rutas = await cargar()
    expect(rutas).toHaveLength(26)
    expect(new Set(rutas).size).toBe(26)
    expect(rutas).toContain('/')
    expect(rutas).toContain('/fontanero-la-herradura')
    expect(rutas).toContain('/zonas')
    expect(rutas).toContain('/servicios')
    expect(rutas).toContain('/instrumentos')
    expect(rutas.every((r) => r.startsWith('/') && (r === '/' || !r.endsWith('/')))).toBe(true)
    expect(rutas.some((r) => r.includes('404'))).toBe(false)
  })

  const dist = join(process.cwd(), 'dist')
  const hayDist = existsSync(join(dist, 'index.html')) && existsSync(join(dist, 'sitemap.xml'))
  it.skipIf(!hayDist)('coincide con las páginas HTML construidas en dist/ (se omite si no hay build)', async () => {
    const walk = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
    const construidas = walk(dist)
      .map((f) => relative(dist, f).split('\\').join('/'))
      .filter((f) => f.endsWith('.html'))
      .map((f) => '/' + f.replace(/\.html$/, '').replace(/^index$/, ''))
      .filter((r) => r !== '/404')
      .sort()
    expect(construidas).toEqual([...(await cargar())].sort())
  })
})
