import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { servicioSchema } from '@/features/servicios/application/schemas/servicio-schema'
import { validate } from '@/shared/application/validation/validation'
import { NOMBRE_SERVICIO } from '@/shared/domain/catalogo.constants'

const DIR = join(process.cwd(), 'src/content/servicios')
const SLUGS = ['localizacion-de-fugas', 'reparaciones', 'mantenimiento', 'instalaciones-de-fontaneria', 'otros-servicios'] as const
const INSTRUMENTOS = ['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad']

const servicios = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter(readFileSync(join(DIR, f), 'utf8'))
    return { fichero: f.replace(/\.md$/, ''), data, cuerpo: content.trim() }
  })

const porSlug = (slug: string) => {
  const servicio = servicios.find((s) => s.fichero === slug)
  if (!servicio) throw new Error(`falta el servicio ${slug}`)
  return servicio
}

/** Texto legible del Markdown: sin URLs de enlaces ni marcas. */
const textoPlano = (md: string) =>
  md
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[#*_>[\]`-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const palabras = (md: string) => textoPlano(md).split(' ').filter((p) => /\p{L}/u.test(p)).length

const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

describe('contenido de los servicios', () => {
  it('existen exactamente los 5 servicios del spec', () => {
    expect(servicios.map((s) => s.fichero).sort()).toEqual([...SLUGS].sort())
  })

  it.each(SLUGS)('%s cumple el schema, su slug coincide con el fichero y su título sigue el patrón', (slug) => {
    const servicio = porSlug(slug)
    const r = validate(servicioSchema, servicio.data)
    expect(r.ok ? null : r.fieldErrors).toBeNull()
    expect(servicio.data.slug).toBe(slug)
    expect(servicio.data.nombre).toBe(NOMBRE_SERVICIO[slug])
    expect(servicio.data.titulo).toBe(`${NOMBRE_SERVICIO[slug]} en la Costa Tropical`)
  })

  it.each(SLUGS)('%s tiene un cuerpo de al menos 400 palabras y al menos 3 preguntas', (slug) => {
    const servicio = porSlug(slug)
    expect(palabras(servicio.cuerpo)).toBeGreaterThanOrEqual(400)
    expect((servicio.data.faq as unknown[]).length).toBeGreaterThanOrEqual(3)
  })

  it('solo localización de fugas es el servicio destacado', () => {
    const destacados = servicios.filter((s) => s.data.destacado === true).map((s) => s.fichero)
    expect(destacados).toEqual(['localizacion-de-fugas'])
  })

  it('localización de fugas enlaza a los 5 instrumentos, también a la cámara de arquetas', () => {
    const { data, cuerpo } = porSlug('localizacion-de-fugas')
    expect([...(data.instrumentos as string[])].sort()).toEqual([...INSTRUMENTOS].sort())
    for (const slug of INSTRUMENTOS) expect(cuerpo, slug).toContain(`](/instrumentos/${slug}/)`)
    expect(cuerpo).toContain('](/instrumentos/camara-de-arquetas/)')
  })

  it('otros servicios menciona albañilería, electricidad, pintura, climatización e impermeabilizaciones', () => {
    const cuerpo = sinTildes(porSlug('otros-servicios').cuerpo)
    for (const oficio of ['albanileria', 'electricidad', 'pintura', 'climatizacion', 'impermeabilizaciones']) {
      expect(cuerpo, oficio).toContain(oficio)
    }
  })

  it('entradillas, descripciones y preguntas distintas entre servicios', () => {
    for (const campo of ['entradilla', 'descripcion'] as const) {
      const valores = servicios.map((s) => s.data[campo])
      expect(new Set(valores).size, campo).toBe(servicios.length)
    }
    const preguntas = servicios.flatMap((s) => (s.data.faq as { pregunta: string }[]).map((q) => q.pregunta))
    expect(new Set(preguntas).size).toBe(preguntas.length)
  })

  it('no da direcciones ni invita a ir a una oficina: las bases no son locales de atención', () => {
    for (const s of servicios) {
      const todo = sinTildes(`${JSON.stringify(s.data)}\n${s.cuerpo}`)
      expect(todo, s.fichero).not.toMatch(/c\. ancha|calle ancha|av\. costa del sol|avenida costa del sol|oficina|ven a vernos|pasate/)
    }
  })

  it('la frase de experiencia no se repite en el cuerpo: ya la lleva la celda «20 años»', () => {
    for (const s of servicios) expect(sinTildes(s.cuerpo), s.fichero).not.toContain('nos avala')
  })

  it('no hay texto prohibido ni marcadores', () => {
    const prohibido = /24 ?h|24 horas|urgencia|mapfre|aseguradora|siniestro|demo|lorem|pendiente|llamar|llamanos|garantia|garantizamos|certificad/
    for (const s of servicios) {
      const todo = sinTildes(`${JSON.stringify(s.data)}\n${s.cuerpo}`)
      expect(todo, s.fichero).not.toMatch(prohibido)
      expect(s.cuerpo.replace(/\[[^\]]+\]\([^)]+\)/g, ''), s.fichero).not.toMatch(/\[[^\]]*\]/)
    }
  })
})
