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
  href: `/instrumentos/${slug}/`,
})
const servicio = (slug: ServicioSlug): ServicioResumenDTO => ({ slug, nombre: slug, entradilla: '', destacado: false, href: `/servicios/${slug}/` })

const todos = (['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const).map((s) => instrumento(s))

describe('repartirTecnicas', () => {
  it('tres con foto en el orden del lienzo y el resto en su orden', () => {
    const { conFoto, sinFoto } = repartirTecnicas(todos)
    expect(conFoto.map((i) => i.slug)).toEqual(['geofono', 'termografia', 'camara-de-arquetas'])
    expect(sinFoto.map((i) => i.slug)).toEqual(['gas-trazador', 'medidor-de-humedad'])
  })
  it('falla si falta un instrumento con foto', () => {
    expect(() => repartirTecnicas(todos.filter((i) => i.slug !== 'termografia'))).toThrow('termografia')
  })
  it('falla si un instrumento con foto no la tiene', () => {
    const sinFoto = todos.map((i) => (i.slug === 'geofono' ? { ...i, foto: undefined } : i))
    expect(() => repartirTecnicas(sinFoto)).toThrow('geofono')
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
