import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { describe, expect, it } from 'vitest'
import { instrumentoSchema } from '@/features/instrumentos/application/schemas/instrumento-schema'
import { validate } from '@/shared/application/validation/validation'
import { NOMBRE_INSTRUMENTO } from '@/shared/domain/catalogo.constants'

const DIR = join(process.cwd(), 'src/content/instrumentos')
const FOTOS = join(process.cwd(), 'src/assets/fotos')
const SLUGS = ['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const

const instrumentos = readdirSync(DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, content } = matter(readFileSync(join(DIR, f), 'utf8'))
    return { fichero: f.replace(/\.md$/, ''), data, cuerpo: content.trim() }
  })

const porSlug = (slug: string) => {
  const instrumento = instrumentos.find((i) => i.fichero === slug)
  if (!instrumento) throw new Error(`falta el instrumento ${slug}`)
  return instrumento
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

describe('contenido de los instrumentos', () => {
  it('existen exactamente los 5 instrumentos del spec', () => {
    expect(instrumentos.map((i) => i.fichero).sort()).toEqual([...SLUGS].sort())
  })

  it.each(SLUGS)('%s cumple el schema, su slug coincide con el fichero y su nombre es el del catálogo', (slug) => {
    const instrumento = porSlug(slug)
    const r = validate(instrumentoSchema, instrumento.data)
    expect(r.ok ? null : r.fieldErrors).toBeNull()
    expect(instrumento.data.slug).toBe(slug)
    expect(instrumento.data.nombre).toBe(NOMBRE_INSTRUMENTO[slug])
  })

  it.each(SLUGS)('%s tiene foto y el fichero existe en src/assets/fotos', (slug) => {
    const foto = porSlug(slug).data.foto as string | undefined
    expect(foto, slug).toBeTruthy()
    expect(existsSync(join(FOTOS, foto ?? '')), foto).toBe(true)
  })

  it.each(SLUGS)('%s tiene un cuerpo de al menos 300 palabras, al menos 3 preguntas y 2 usos', (slug) => {
    const instrumento = porSlug(slug)
    expect(palabras(instrumento.cuerpo)).toBeGreaterThanOrEqual(300)
    expect((instrumento.data.faq as unknown[]).length).toBeGreaterThanOrEqual(3)
    expect((instrumento.data.cuandoSeUsa as unknown[]).length).toBeGreaterThanOrEqual(2)
  })

  it('la cámara de arquetas menciona el localizador inalámbrico', () => {
    const { data, cuerpo } = porSlug('camara-de-arquetas')
    expect(sinTildes(`${JSON.stringify(data)}\n${cuerpo}`)).toContain('localizador inalambrico')
    expect(sinTildes(cuerpo)).toContain('localizador inalambrico')
  })

  it.each(SLUGS)('%s enlaza a localización de fugas', (slug) => {
    expect(porSlug(slug).cuerpo).toContain('](/servicios/localizacion-de-fugas/)')
  })

  it('entradillas, descripciones, títulos y preguntas distintos entre instrumentos', () => {
    for (const campo of ['entradilla', 'descripcion', 'titulo', 'paraQue'] as const) {
      const valores = instrumentos.map((i) => i.data[campo])
      expect(new Set(valores).size, campo).toBe(instrumentos.length)
    }
    const preguntas = instrumentos.flatMap((i) => (i.data.faq as { pregunta: string }[]).map((q) => q.pregunta))
    expect(new Set(preguntas).size).toBe(preguntas.length)
  })

  it('no da direcciones ni invita a ir a una oficina: las bases no son locales de atención', () => {
    for (const i of instrumentos) {
      const todo = sinTildes(`${JSON.stringify(i.data)}\n${i.cuerpo}`)
      expect(todo, i.fichero).not.toMatch(/c\. ancha|calle ancha|av\. costa del sol|avenida costa del sol|oficina|ven a vernos|pasate/)
    }
  })

  it('la frase de experiencia no va en el cuerpo: la lleva la plantilla', () => {
    for (const i of instrumentos) expect(sinTildes(i.cuerpo), i.fichero).not.toContain('nos avala')
  })

  it('no hay texto prohibido, cifras de precisión ni marcadores', () => {
    const prohibido = /24 ?h|24 horas|urgencia|mapfre|aseguradora|siniestro|\bdemo\b|lorem|pendiente|llamar|llamanos|garantia|garantizamos|certificad|precision de|milimetr|\d+ ?(cm|mm|%)/
    for (const i of instrumentos) {
      const todo = sinTildes(`${JSON.stringify(i.data)}\n${i.cuerpo}`)
      expect(todo, i.fichero).not.toMatch(prohibido)
      expect(i.cuerpo.replace(/\[[^\]]+\]\([^)]+\)/g, ''), i.fichero).not.toMatch(/\[[^\]]*\]/)
    }
  })
})
