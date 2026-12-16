import { describe, expect, it } from 'vitest'
import { business } from '@/shared/infrastructure/config/business'
import { buildLlmsTxt } from '@/shared/infrastructure/seo/llms'

const secciones = [
  { titulo: 'Zonas', enlaces: [{ nombre: 'Motril', url: 'https://sabishome.es/fontanero-motril/', descripcion: 'Fontanero en Motril.' }] },
  { titulo: 'Servicios', enlaces: [{ nombre: 'Fugas', url: 'https://sabishome.es/servicios/fugas/', descripcion: 'Localizamos fugas.' }] },
]
const txt = buildLlmsTxt(business, secciones)

describe('buildLlmsTxt', () => {
  it('empieza por el título y lleva un resumen', () => {
    expect(txt.startsWith('# Sabis Home\n')).toBe(true)
    expect(txt).toMatch(/^> .+/m)
  })
  it('incluye las dos bases con sus zonas y sin dirección postal', () => {
    expect(txt).toContain('Motril: Motril, Salobreña, Castell de Ferro, Alpujarra')
    expect(txt).toContain('Almuñécar: Almuñécar, La Herradura')
    expect(txt).not.toContain('Gabriela Mistral')
    expect(txt).not.toContain('18600')
  })
  it('incluye WhatsApp y una sección por bloque con enlaces absolutos', () => {
    expect(txt).toContain('https://wa.me/34744475415')
    expect(txt).toContain('## Zonas')
    expect(txt).toContain('## Servicios')
    expect(txt).toContain('- [Motril](https://sabishome.es/fontanero-motril/): Fontanero en Motril.')
  })
  it('no contiene contenido prohibido ni correo', () => {
    expect(txt.toLowerCase()).not.toContain('mapfre')
    expect(txt).not.toContain(business.email)
  })
})
