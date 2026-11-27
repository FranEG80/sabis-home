import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import ProsaDesplegable from '@/components/ui/prosa-desplegable.astro'
import { apartarSeccion, recortarEntrada, seccionesProsa } from '@/components/ui/secciones-prosa'

const HTML = `<p>Entrada corta.</p>
<h2 id="uno">Primera parte</h2>
<p>Texto de la <a href="/x">primera</a>.</p>
<h2 id="dos">Segunda &amp; última</h2>
<p>Texto de la segunda.</p>
<p>Cierre.</p>`

describe('seccionesProsa', () => {
  it('deja la entrada aparte y parte el resto por sus H2 sin perder nada', () => {
    const { entrada, secciones } = seccionesProsa(HTML)
    expect(entrada).toBe('<p>Entrada corta.</p>')
    expect(secciones).toEqual([
      { titulo: 'Primera parte', id: 'uno', cuerpo: '<p>Texto de la <a href="/x">primera</a>.</p>' },
      { titulo: 'Segunda &amp; última', id: 'dos', cuerpo: '<p>Texto de la segunda.</p>\n<p>Cierre.</p>' },
    ])
  })

  it('sin H2 todo es entrada; si empieza por H2 la entrada queda vacía', () => {
    expect(seccionesProsa('<p>Solo.</p>')).toEqual({ entrada: '<p>Solo.</p>', secciones: [] })
    expect(seccionesProsa('<h2>A</h2><p>a</p>').entrada).toBe('')
  })
})

describe('apartarSeccion', () => {
  it('saca la sección que encaja y deja el resto intacto', () => {
    const { html, seccion } = apartarSeccion(HTML, /^Primera/)
    expect(seccion).toEqual({ titulo: 'Primera parte', id: 'uno', cuerpo: '<p>Texto de la <a href="/x">primera</a>.</p>' })
    expect(html).not.toContain('Primera parte')
    expect(seccionesProsa(html).secciones.map((s) => s.id)).toEqual(['dos'])
    expect(html).toContain('<p>Entrada corta.</p>')
  })
  it('si no encaja, no toca nada', () => {
    expect(apartarSeccion(HTML, /nada/)).toEqual({ html: HTML })
  })
})

describe('recortarEntrada', () => {
  const P = '<p>Una frase corta con <a href="/a">un enlace. Con punto</a> dentro. Otra frase más. Y otra más larga que ya no cabe en el límite.</p><p>Segundo.</p>'
  it('deja las primeras frases hasta el límite de palabras sin cortar enlaces y devuelve el resto', () => {
    const { visible, resto } = recortarEntrada(P, 12)
    expect(visible).toBe('<p>Una frase corta con <a href="/a">un enlace. Con punto</a> dentro. Otra frase más.</p>')
    expect(resto).toBe('<p>Y otra más larga que ya no cabe en el límite.</p>\n<p>Segundo.</p>')
  })
  it('siempre deja al menos una frase', () => {
    expect(recortarEntrada('<p>Una dos tres cuatro. Cinco.</p>', 1).visible).toBe('<p>Una dos tres cuatro.</p>')
  })
})

describe('ProsaDesplegable', () => {
  it('cada H2 queda fuera del summary y le sigue su «Saber más» cerrado, con el texto dentro', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(ProsaDesplegable, { props: { html: HTML } })
    const detalles = [...html.matchAll(/<details[^>]*data-saber-mas[^>]*>[\s\S]*?<\/details>/g)].map(([d]) => d)
    expect(detalles).toHaveLength(2)
    expect(detalles[0]).not.toMatch(/<details[^>]*\sopen/)
    expect(html).toMatch(/<h2[^>]*id="uno"[^>]*>Primera parte<\/h2>\s*<details/)
    for (const d of detalles) expect(d.match(/<summary[\s\S]*?<\/summary>/)?.[0]).not.toMatch(/<h2/)
    expect(detalles[0].replace(/<[^>]+>/g, '')).toContain('Saber más: Primera parte')
    expect(detalles[1]).toContain('<p>Cierre.</p>')
    expect(html.indexOf('Entrada corta.')).toBeLessThan(html.indexOf('<details'))
  })
})
