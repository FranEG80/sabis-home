import { describe, expect, it } from 'vitest'
import { NOMBRE_ZONA } from '@/shared/domain/catalogo.constants'
import { business } from '@/shared/infrastructure/config/business'
import {
  breadcrumbLd,
  faqLd,
  organizationLd,
  plumberLd,
  serviceLd,
} from '@/shared/infrastructure/seo/json-ld'

const site = 'https://sabishome.es'
const j = (x: object) => JSON.parse(JSON.stringify(x))

describe('plumberLd', () => {
  const [motril, almunecar] = business.sedes
  const m = j(plumberLd(business, motril, site, NOMBRE_ZONA))
  const a = j(plumberLd(business, almunecar, site, NOMBRE_ZONA))

  it('datos de la sede Motril', () => {
    expect(m['@type']).toBe('Plumber')
    expect(m['@id']).toBe('https://sabishome.es/#sede-motril')
    expect(m.address.postalCode).toBe('18600')
    expect(m.telephone).toBe('+34744475415')
    expect(m.sameAs).toContain('https://maps.app.goo.gl/PMg7VPBw5P3FF7v37')
    expect(m.areaServed.map((x: { name: string }) => x.name)).toEqual(['Motril', 'Salobreña', 'Castell de Ferro', 'Alpujarra'])
    expect(m.parentOrganization).toEqual({ '@id': 'https://sabishome.es/#organizacion' })
    expect(m.openingHoursSpecification[0].dayOfWeek).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ])
  })

  it('areaServed de Almuñécar', () => {
    expect(a.areaServed.map((x: { name: string }) => x.name)).toEqual([
      'Almuñécar',
      'La Herradura',
    ])
  })

  it('NAP coincide con la configuración', () => {
    business.sedes.forEach((s) => {
      const ld = j(plumberLd(business, s, site, NOMBRE_ZONA))
      expect(ld.address.postalCode).toBe(s.codigoPostal)
      expect(ld.address.addressLocality).toBe(s.localidad)
      expect(ld.address.addressRegion).toBe(s.provincia)
      expect(ld.address.addressCountry).toBe(s.pais)
    })
  })
})

describe('plumberLd sin dirección de calle', () => {
  it('PostalAddress solo con localidad, CP, provincia y país; sin geo', () => {
    business.sedes.forEach((s) => {
      const ld = j(plumberLd(business, s, site, NOMBRE_ZONA))
      expect(Object.keys(ld.address).sort()).toEqual(
        ['@type', 'addressCountry', 'addressLocality', 'addressRegion', 'postalCode'].sort(),
      )
      expect(ld.address.streetAddress).toBeUndefined()
      expect(ld.geo).toBeUndefined()
      expect(JSON.stringify(ld)).not.toMatch(/streetAddress|GeoCoordinates/)
    })
  })
})

describe('organizationLd', () => {
  const o = j(organizationLd(business, site))
  it('identidad', () => {
    expect(o['@id']).toBe('https://sabishome.es/#organizacion')
    expect(o.name).toBe('Sabis Home')
    expect(o.logo).toBe('https://sabishome.es/brand/logo.png')
    expect(o.subOrganization).toEqual([
      { '@id': 'https://sabishome.es/#sede-motril' },
      { '@id': 'https://sabishome.es/#sede-almunecar' },
    ])
  })
  it('sin aseguradoras', () => {
    const t = JSON.stringify(o).toLowerCase()
    expect(t).not.toContain('mapfre')
    expect(t).not.toContain('aseguradora')
  })
})

describe('otros', () => {
  it('breadcrumbLd', () => {
    const ld = j(breadcrumbLd(
      [
        { nombre: 'Inicio', href: '/' },
        { nombre: 'Servicios', href: '/servicios' },
        { nombre: 'Fugas', href: '/servicios/fugas' },
      ],
      site,
    ))
    expect(ld.itemListElement[2].position).toBe(3)
    expect(ld.itemListElement[2].item).toBe('https://sabishome.es/servicios/fugas')
  })
  it('serviceLd', () => {
    const ld = j(serviceLd({ nombre: 'X', descripcion: 'Y', url: '/x/' }, site, NOMBRE_ZONA))
    expect(ld.provider).toEqual({ '@id': 'https://sabishome.es/#organizacion' })
    expect(ld.areaServed).toHaveLength(6)
  })
  it('todos los horario.dias del negocio se mapean', () => {
    const [sede] = business.sedes
    const ld = j(plumberLd(business, sede, site, NOMBRE_ZONA))
    ld.openingHoursSpecification.forEach((h: { dayOfWeek: string[] }) =>
      expect(h.dayOfWeek.length).toBeGreaterThan(0),
    )
  })
  it('horario.dias desconocido lanza error', () => {
    const b = { ...business, horario: [{ dias: 'Fines de semana', abre: '08:00', cierra: '18:00' }] }
    expect(() => plumberLd(b, business.sedes[0], site, NOMBRE_ZONA)).toThrow('Fines de semana')
  })
  it('faqLd', () => {
    const ld = j(faqLd([{ pregunta: 'p', respuesta: 'r' }]))
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe('r')
  })
})
