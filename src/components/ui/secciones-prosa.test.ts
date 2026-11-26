import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import ProsaDesplegable from '@/components/ui/prosa-desplegable.astro'
import { seccionesProsa } from '@/components/ui/secciones-prosa'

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

describe('ProsaDesplegable', () => {
  it('cada H2 es un «Saber más» cerrado con su H2 en el summary y el texto dentro', async () => {
    const container = await AstroContainer.create()
    const html = await container.renderToString(ProsaDesplegable, { props: { html: HTML } })
    const detalles = [...html.matchAll(/<details[^>]*data-saber-mas[^>]*>[\s\S]*?<\/details>/g)].map(([d]) => d)
    expect(detalles).toHaveLength(2)
    expect(detalles[0]).not.toMatch(/<details[^>]*\sopen/)
    expect(detalles[0]).toMatch(/<summary[\s\S]*Saber más[\s\S]*<h2[^>]*id="uno"[^>]*>Primera parte<\/h2>[\s\S]*<\/summary>/)
    expect(detalles[1]).toContain('Segunda &amp; última')
    expect(detalles[1]).toContain('<p>Cierre.</p>')
    expect(html.indexOf('Entrada corta.')).toBeLessThan(html.indexOf('<details'))
  })
})
