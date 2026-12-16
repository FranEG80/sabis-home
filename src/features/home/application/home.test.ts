import { describe, expect, it } from 'vitest'
import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import { repartirServicios, repartirTecnicas } from '@/features/home/application/home'
import type { InstrumentoSlug, ServicioSlug } from '@/shared/domain/catalogo.type'

const instrumento = (slug: InstrumentoSlug): InstrumentoResumenDTO => ({
  slug,
  nombre: slug,
  lema: '',
  entradilla: '',
  foto: `${slug}.jpg`,
  href: `/instrumentos/${slug}`,
})
const servicio = (slug: ServicioSlug): ServicioResumenDTO => ({ slug, nombre: slug, entradilla: '', destacado: false, href: `/servicios/${slug}` })

const todos = (['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const).map((s) => instrumento(s))

describe('repartirTecnicas', () => {
  it('tres grandes en el orden del lienzo y el resto, apaisadas, en su orden', () => {
    const { grandes, apaisadas } = repartirTecnicas(todos)
    expect(grandes.map((i) => i.slug)).toEqual(['geofono', 'termografia', 'camara-de-arquetas'])
    expect(apaisadas.map((i) => i.slug)).toEqual(['gas-trazador', 'medidor-de-humedad'])
  })
  it('falla si falta un instrumento grande', () => {
    expect(() => repartirTecnicas(todos.filter((i) => i.slug !== 'termografia'))).toThrow('termografia')
  })
  it.each(['geofono', 'gas-trazador'])('falla si %s no tiene foto: todas las técnicas la llevan', (slug) => {
    const sinFoto = todos.map((i) => (i.slug === slug ? { ...i, foto: undefined } : i))
    expect(() => repartirTecnicas(sinFoto)).toThrow(slug)
  })
})

describe('repartirServicios', () => {
  it('separa «Otros servicios» y conserva el orden', () => {
    const r = repartirServicios(
      (['localizacion-de-fugas', 'reparaciones', 'mantenimiento', 'instalaciones-de-fontaneria', 'otros-servicios'] as const).map(servicio),
    )
    expect(r.principales.map((s) => s.slug)).toEqual(['localizacion-de-fugas', 'reparaciones', 'mantenimiento', 'instalaciones-de-fontaneria'])
    expect(r.otros?.slug).toBe('otros-servicios')
  })
})
