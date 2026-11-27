import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Textos con aire (opción A del cliente): en las páginas de texto largo, resumen corto arriba con el botón de
 * WhatsApp, y el texto largo en desplegables «Saber más» que siguen en el HTML.
 * Se comprueba sobre `dist/` (lo construye `pnpm verify` antes de los tests).
 */
const dist = join(process.cwd(), 'dist')
const hayDist = existsSync(join(dist, 'index.html'))

/** ~4 líneas de la entradilla en móvil (375 px, 18 px de cuerpo). */
const MAX_RESUMEN = 150

const html = (archivo: string) => readFileSync(join(dist, archivo), 'utf8')
const texto = (h: string) =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
const enCarpeta = (carpeta: string) =>
  readdirSync(join(dist, carpeta))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `${carpeta}/${f}`)

const paginas = () => [
  ...readdirSync(dist).filter((f) => /^fontanero-.+\.html$/.test(f)),
  ...enCarpeta('servicios'),
  ...enCarpeta('instrumentos'),
  'comunidades-y-empresas.html',
  'nosotros.html',
]

describe.skipIf(!hayDist)('textos con aire (dist/)', () => {
  it('cubre las 6 zonas, 5 servicios, 5 instrumentos, comunidades y nosotros', () => {
    const p = paginas()
    expect(p.filter((f) => f.startsWith('fontanero-'))).toHaveLength(6)
    expect(p.filter((f) => f.startsWith('servicios/'))).toHaveLength(5)
    expect(p.filter((f) => f.startsWith('instrumentos/'))).toHaveLength(5)
  })

  it('cada página tiene un resumen corto en el hero, junto al botón de WhatsApp', () => {
    for (const archivo of paginas()) {
      const h = html(archivo)
      const hero = h.match(/<section[^>]*>[\s\S]*?<h1[\s\S]*?<\/section>/)?.[0] ?? ''
      const resumenes = [...hero.matchAll(/<p[^>]*data-resumen[^>]*>([\s\S]*?)<\/p>/g)]
      expect(resumenes, archivo).toHaveLength(1)
      expect(texto(resumenes[0][1]).length, `${archivo}: ${texto(resumenes[0][1])}`).toBeLessThanOrEqual(MAX_RESUMEN)
      expect(hero, archivo).toContain('https://wa.me/34744475415')
    }
  })

  it('cada página tiene al menos un desplegable «Saber más», cerrado y con su texto en el HTML', () => {
    for (const archivo of paginas()) {
      const h = html(archivo)
      const desplegables = [...h.matchAll(/<details[^>]*data-saber-mas[^>]*>([\s\S]*?)<\/details>/g)]
      expect(desplegables.length, archivo).toBeGreaterThan(0)
      for (const [abierto, dentro] of desplegables) {
        expect(abierto, archivo).not.toMatch(/<details[^>]*\sopen/)
        const summary = dentro.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1] ?? ''
        expect(texto(summary), archivo).toMatch(/^Saber más/)
        expect(texto(dentro.replace(/<summary[\s\S]*?<\/summary>/, '')).length, archivo).toBeGreaterThan(20)
      }
    }
  })

  it('ningún encabezado va dentro de un summary (VoiceOver iOS); el summary nombra su sección', () => {
    for (const archivo of paginas()) {
      for (const [, summary] of html(archivo).matchAll(/<details[^>]*data-saber-mas[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>/g)) {
        expect(summary, archivo).not.toMatch(/<h[1-6][\s>]/)
        expect(texto(summary), archivo).toMatch(/^Saber más ?: \S/)
      }
      expect(html(archivo).match(/<summary[\s\S]*?<\/summary>/g)?.join('') ?? '', archivo).not.toMatch(/<h[1-6][\s>]/)
    }
  })

  it('zonas, servicios e instrumentos: cada H2 del artículo va seguido de su «Saber más»', () => {
    const conMarkdown = paginas().filter((f) => !['comunidades-y-empresas.html', 'nosotros.html'].includes(f))
    for (const archivo of conMarkdown) {
      const articulo = html(archivo).match(/<article[\s\S]*?<\/article>/)?.[0] ?? ''
      const h2 = articulo.match(/<h2[\s>]/g) ?? []
      const seguidos = articulo.match(/<\/h2>\s*<details[^>]*data-saber-mas/g) ?? []
      expect(h2.length, archivo).toBeGreaterThan(0)
      expect(seguidos.length, archivo).toBe(h2.length)
    }
  })

  it('el resto de la entrada va en su propio «Saber más» del tema de la página, antes de los de cada H2', () => {
    const conMarkdown = paginas().filter((f) => !['comunidades-y-empresas.html', 'nosotros.html'].includes(f))
    let conResto = 0
    for (const archivo of conMarkdown) {
      const articulo = html(archivo).match(/<article[\s\S]*?<\/article>/)?.[0] ?? ''
      // Desplegables que no siguen a un H2: solo puede haber uno, el primero, con el título a la vista.
      const sueltos = [...articulo.matchAll(/(<\/h2>\s*)?<details[^>]*data-saber-mas[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>/g)].filter(([, h2]) => !h2)
      expect(sueltos.length, archivo).toBeLessThanOrEqual(1)
      if (sueltos.length === 0) continue
      conResto++
      expect(articulo.indexOf(sueltos[0][0]), archivo).toBeLessThan(articulo.search(/<\/h2>\s*<details/))
      expect(sueltos[0][2], archivo).not.toContain('sr-only')
    }
    expect(conResto).toBeGreaterThan(0)
  })

  it('la entrada visible del texto largo es corta (≤ 35 palabras)', () => {
    const conMarkdown = paginas().filter((f) => !['comunidades-y-empresas.html', 'nosotros.html'].includes(f))
    for (const archivo of conMarkdown) {
      const articulo = html(archivo).match(/<article[\s\S]*?<\/article>/)?.[0] ?? ''
      const antes = articulo.slice(0, articulo.search(/<div[^>]*class="saber-mas/))
      const entrada = antes.match(/<div class="prosa">([\s\S]*?)<\/div>/)?.[1] ?? ''
      const palabras = texto(entrada).split(' ').filter((p) => /\p{L}/u.test(p)).length
      expect(palabras, archivo).toBeGreaterThan(0)
      expect(palabras, `${archivo}: ${texto(entrada)}`).toBeLessThanOrEqual(35)
    }
  })

  it('sin secciones repetidas: zonas cercanas en la celda de la base, averías e instrumentos junto a sus tarjetas', () => {
    for (const archivo of paginas().filter((f) => f.startsWith('fontanero-'))) {
      const h = html(archivo)
      expect(h, archivo).not.toContain('id="cercanas-titulo"')
      expect(h, archivo).toContain('Todas las zonas')
    }
    for (const archivo of enCarpeta('instrumentos')) {
      const h = html(archivo)
      const articulo = h.match(/<article[\s\S]*?<\/article>/)?.[0] ?? ''
      expect(articulo, archivo).not.toMatch(/En qué averías/)
      expect(h.indexOf('En qué averías'), archivo).toBeGreaterThan(h.indexOf('id="usos-titulo"'))
    }
    const fugas = html('servicios/localizacion-de-fugas.html')
    expect(fugas.match(/<article[\s\S]*?<\/article>/)?.[0], 'fugas').not.toContain('Los cinco instrumentos que usamos')
    expect(fugas.indexOf('Los cinco instrumentos que usamos')).toBeGreaterThan(fugas.indexOf('id="como-titulo"'))
    expect(html('comunidades-y-empresas.html')).not.toContain('id="camara-titulo"')
  })

  it('instrumentos: las preguntas frecuentes van antes de «Otros instrumentos»', () => {
    for (const archivo of enCarpeta('instrumentos')) {
      const h = html(archivo)
      const faq = h.indexOf('id="faq-preguntas-sobre')
      const otros = h.indexOf('id="otros-titulo"')
      expect(faq, archivo).toBeGreaterThan(-1)
      expect(otros, archivo).toBeGreaterThan(faq)
    }
  })
})
