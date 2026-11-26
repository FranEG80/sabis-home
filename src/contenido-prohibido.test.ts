import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buscarProhibidos } from '@/shared/domain/contenido-prohibido'

const SRC = join(process.cwd(), 'src')

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )

const rel = (f: string) => relative(SRC, f).split('\\').join('/')

/** Contenido y plantillas: Markdown de las colecciones y `.astro` de páginas, layouts, componentes y presentación. */
const enAlcance = (r: string) =>
  !r.endsWith('.test.ts') &&
  ((r.startsWith('content/') && r.endsWith('.md')) ||
    (r.startsWith('pages/') && r.endsWith('.astro')) ||
    (r.startsWith('layouts/') && r.endsWith('.astro')) ||
    (r.startsWith('components/') && r.endsWith('.astro')) ||
    (/^features\/[^/]+\/presentation\//.test(r) && r.endsWith('.astro')))

const ficheros = walk(SRC).filter((f) => enAlcance(rel(f)))

describe('buscarProhibidos', () => {
  it('detecta términos prohibidos sin distinguir mayúsculas ni tildes', () => {
    expect(buscarProhibidos('Atendemos URGENCIAS')).toEqual(['urgencia(s)'])
    expect(buscarProhibidos('Servicio 24h')).toContain('24 h / 24h / 24 horas')
    expect(buscarProhibidos('Llámanos hoy')).toContain('llamar / llámanos')
    expect(buscarProhibidos('Trabajamos con Mapfre')).toContain('mapfre')
    expect(buscarProhibidos('Una demo del servicio')).toContain('demo')
  })

  it('no confunde palabras que contienen un término', () => {
    expect(buscarProhibidos('Podemos ir hoy; atendemos en toda la costa.')).toEqual([])
  })

  it('detecta direcciones de calle de las bases', () => {
    expect(buscarProhibidos('C. Ancha, 12')).toContain('dirección de calle (C. Ancha)')
    expect(buscarProhibidos('Avenida Costa del Sol')).toContain('dirección (Costa del Sol)')
    expect(buscarProhibidos('"streetAddress": "x"')).toContain('streetAddress')
  })

  it('detecta marcadores sin redactar', () => {
    expect(buscarProhibidos('Hola [NOMBRE]')).toContain('marcador […]')
    expect(buscarProhibidos('Texto […] más')).toContain('marcador […]')
    expect(buscarProhibidos('[Motril](/fontanero-motril/)')).toEqual([])
  })
})

describe('contenido publicado', () => {
  it('hay ficheros que revisar', () => {
    expect(ficheros.length).toBeGreaterThan(20)
  })

  it.each(ficheros.map((f) => [rel(f), f]))('%s no contiene términos prohibidos', (_, fichero) => {
    expect(buscarProhibidos(readFileSync(fichero, 'utf8'))).toEqual([])
  })
})
