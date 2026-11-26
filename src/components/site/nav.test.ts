import { describe, expect, it } from 'vitest'
import { GRUPO_OTRAS_ZONAS, NAV, segmentosDe } from '@/components/site/nav'

const zonas = NAV.find((item) => item.href === '/zonas/')?.hijos ?? []

describe('menú de zonas', () => {
  it('primero las cuatro principales, luego «Otras zonas» y al final «Todas las zonas»', () => {
    expect(zonas.map((z) => z.label)).toEqual([
      'Motril',
      'Salobreña',
      'Almuñécar',
      'La Herradura',
      'Castell de Ferro',
      'Alpujarra',
      'Todas las zonas',
    ])
    expect(zonas.at(-1)?.href).toBe('/zonas/')
  })

  it('agrupa Castell de Ferro y la Alpujarra bajo «Otras zonas»', () => {
    expect(segmentosDe(zonas).map((s) => [s.grupo, s.enlaces.map((e) => e.href)])).toEqual([
      [undefined, ['/fontanero-motril/', '/fontanero-salobrena/', '/fontanero-almunecar/', '/fontanero-la-herradura/']],
      [GRUPO_OTRAS_ZONAS, ['/fontanero-castell-de-ferro/', '/fontanero-alpujarra/']],
      [undefined, ['/zonas/']],
    ])
  })

  it('un desplegable sin grupos es un único tramo', () => {
    const servicios = NAV.find((item) => item.href === '/servicios/')?.hijos ?? []
    expect(segmentosDe(servicios)).toEqual([{ enlaces: servicios }])
  })
})
