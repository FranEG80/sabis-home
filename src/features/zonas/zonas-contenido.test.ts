import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { zonaSchema } from '@/features/zonas/application/schemas/zona-schema'
import { validate } from '@/shared/application/validation/validation'
import { ORDEN_ZONAS } from '@/shared/domain/catalogo.constants'

const DIR = join(process.cwd(), 'src/content/zonas')
const SLUGS = ['motril', 'salobrena', 'almunecar', 'la-herradura', 'castell-de-ferro', 'alpujarra']

const zonas = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter(readFileSync(join(DIR, f), 'utf8'))
    return { fichero: f.replace(/\.md$/, ''), data, cuerpo: content.trim() }
  })

const porSlug = (slug: string) => {
  const zona = zonas.find((z) => z.fichero === slug)
  if (!zona) throw new Error(`falta la zona ${slug}`)
  return zona
}

/** Texto legible del Markdown: sin URLs de enlaces ni marcas. */
const textoPlano = (md: string) =>
  md
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[#*_>[\]`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const palabras = (md: string) => textoPlano(md).split(' ').filter((p) => /\p{L}/u.test(p)).length

const primeraFrase = (md: string) => {
  const parrafo = md.split(/\n\s*\n/).find((p) => !p.trim().startsWith('#')) ?? ''
  return textoPlano(parrafo).split(/(?<=[.!?])\s/)[0]
}

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

describe('contenido de las zonas', () => {
  it('existen exactamente las 6 zonas del spec', () => {
    expect(zonas.map((z) => z.fichero).sort()).toEqual([...SLUGS].sort())
  })

  it.each(SLUGS)('%s cumple el schema y su slug coincide con el fichero', (slug) => {
    const zona = porSlug(slug)
    const r = validate(zonaSchema, zona.data)
    expect(r.ok ? null : r.fieldErrors).toBeNull()
    expect(zona.data.slug).toBe(slug)
  })

  it('el campo «orden» lista primero las zonas principales (ORDEN_ZONAS)', () => {
    const porOrden = [...zonas].sort((a, b) => a.data.orden - b.data.orden).map((z) => z.fichero)
    expect(porOrden).toEqual([...ORDEN_ZONAS])
  })

  it.each(SLUGS)('%s tiene un cuerpo de al menos 350 palabras', (slug) => {
    expect(palabras(porSlug(slug).cuerpo)).toBeGreaterThanOrEqual(350)
  })

  it('entradillas, enfoques, títulos y primeras frases distintos entre zonas', () => {
    for (const campo of ['entradilla', 'enfoque', 'titulo', 'descripcion'] as const) {
      const valores = zonas.map((z) => z.data[campo])
      expect(new Set(valores).size, campo).toBe(zonas.length)
    }
    const frases = zonas.map((z) => primeraFrase(z.cuerpo))
    expect(frases.every((f) => f.length > 20)).toBe(true)
    expect(new Set(frases).size).toBe(zonas.length)
  })

  it('las preguntas frecuentes no se repiten entre zonas', () => {
    const preguntas = zonas.flatMap((z) => (z.data.faq as { pregunta: string }[]).map((q) => q.pregunta))
    expect(new Set(preguntas).size).toBe(preguntas.length)
  })

  it('La Herradura se dirige a comunidades y enlaza a /comunidades-y-empresas/', () => {
    const zona = porSlug('la-herradura')
    expect(zona.data.publico).toBe('comunidades')
    expect(zona.cuerpo).toContain('](/comunidades-y-empresas/)')
  })

  it('Motril y Almuñécar hablan de su base', () => {
    expect(porSlug('motril').cuerpo).toContain('base en Motril')
    expect(porSlug('almunecar').cuerpo).toContain('base en Almuñécar')
  })

  it('ninguna zona da direcciones ni invita a visitar una sede: vamos nosotros al cliente', () => {
    for (const z of zonas) {
      const visible = { ...z.data, sede: undefined } // «sede» es la clave interna que enlaza con la base
      const todo = `${JSON.stringify(visible)}\n${z.cuerpo}`
      expect(todo, z.fichero).not.toMatch(/C\. Ancha|Costa del Sol|\bCalle\b|\bAv\./)
      expect(todo, z.fichero).not.toMatch(/\bsede\b|oficina|ven a vernos/i)
    }
  })

  it('la frase de experiencia no se repite en el cuerpo: ya la lleva la celda de la plantilla', () => {
    for (const z of zonas) expect(sinTildes(z.cuerpo), z.fichero).not.toContain('nos avala')
  })

  it('no hay texto prohibido ni marcadores', () => {
    const prohibido = /24 ?h|24 horas|urgencia|mapfre|aseguradora|siniestro|demo|lorem|pendiente|llamar|llamanos/
    for (const z of zonas) {
      const todo = sinTildes(`${JSON.stringify(z.data)}\n${z.cuerpo}`)
      expect(todo, z.fichero).not.toMatch(prohibido)
      expect(z.cuerpo.replace(/\[[^\]]+\]\([^)]+\)/g, ''), z.fichero).not.toMatch(/\[[^\]]*\]/)
    }
  })
})
