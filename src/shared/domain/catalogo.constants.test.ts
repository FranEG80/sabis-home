import { describe, expect, it } from 'vitest'
import { NOMBRE_ZONA, ORDEN_ZONAS, ZONAS_OTRAS, ZONAS_PRINCIPALES, esZonaPrincipal } from '@/shared/domain/catalogo.constants'

describe('grupos de zonas', () => {
  it('las principales son las cuatro del mapa de la Costa Tropical', () => {
    expect([...ZONAS_PRINCIPALES].sort()).toEqual(['almunecar', 'la-herradura', 'motril', 'salobrena'])
  })

  it('«otras zonas» son Castell de Ferro y la Alpujarra', () => {
    expect([...ZONAS_OTRAS].sort()).toEqual(['alpujarra', 'castell-de-ferro'])
  })

  it('entre los dos grupos están todas las zonas, sin repetir, y primero las principales', () => {
    expect([...ORDEN_ZONAS].sort()).toEqual(Object.keys(NOMBRE_ZONA).sort())
    expect(new Set(ORDEN_ZONAS).size).toBe(ORDEN_ZONAS.length)
    expect(ORDEN_ZONAS.slice(0, ZONAS_PRINCIPALES.length)).toEqual([...ZONAS_PRINCIPALES])
  })

  it('esZonaPrincipal distingue los grupos', () => {
    expect(esZonaPrincipal('motril')).toBe(true)
    expect(esZonaPrincipal('la-herradura')).toBe(true)
    expect(esZonaPrincipal('castell-de-ferro')).toBe(false)
    expect(esZonaPrincipal('alpujarra')).toBe(false)
  })
})
