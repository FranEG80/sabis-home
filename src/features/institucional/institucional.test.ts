import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import type { SedeDTO } from '@/features/zonas/application/dto/zona-dto.type'
import ComunidadesTemplate from '@/features/institucional/presentation/organisms/comunidades-template.astro'
import ContactoTemplate from '@/features/institucional/presentation/organisms/contacto-template.astro'
import NoEncontradaTemplate from '@/features/institucional/presentation/organisms/no-encontrada-template.astro'
import NosotrosTemplate from '@/features/institucional/presentation/organisms/nosotros-template.astro'
import NoEncontradaPagina from '@/pages/404.astro'
import { business } from '@/shared/infrastructure/config/business'

const zona = (slug: SedeDTO['zonas'][number]['slug'], nombre: string) => ({
  slug,
  nombre,
  locativo: nombre,
  comarca: 'Costa Tropical' as const,
  principal: true,
  href: `/fontanero-${slug}/`,
})
const SEDES: SedeDTO[] = [
  { id: 'motril', localidad: 'Motril', mapsUrl: business.sedes[0].mapsUrl, zonas: [zona('motril', 'Motril'), zona('salobrena', 'Salobreña')] },
  { id: 'almunecar', localidad: 'Almuñécar', mapsUrl: business.sedes[1].mapsUrl, zonas: [zona('la-herradura', 'La Herradura')] },
]

/** Calles reales de las bases: no se publican (no son locales visitables). */
const CALLES = /C\. Ancha|Costa del Sol|Gabriela Mistral/i
const PROHIBIDO = /24 ?h|urgencia|mapfre|aseguradora|siniestro|\bdemo\b|pendiente|llam(ar|anos|enos)/i
const texto = (html: string) => html.replace(/<[^>]+>/g, ' ')

const render = async (componente: Parameters<AstroContainer['renderToString']>[0], props = {}) => {
  const container = await AstroContainer.create()
  return container.renderToString(componente, { props })
}

const ENLACES = {
  laHerradura: '/fontanero-la-herradura/',
  camaraDeArquetas: '/instrumentos/camara-de-arquetas/',
  geofono: '/instrumentos/geofono/',
  gasTrazador: '/instrumentos/gas-trazador/',
  mantenimiento: '/servicios/mantenimiento/',
  reparaciones: '/servicios/reparaciones/',
  zonas: '/zonas/',
}
const FAQ = [{ pregunta: '¿Una?', respuesta: 'Sí.' }]

describe('páginas institucionales', () => {
  it('contacto: solo WhatsApp, sin teléfono, correo ni dirección; enlaza a los perfiles de Google', async () => {
    const html = await render(ContactoTemplate, { sedes: SEDES })
    expect(html).toContain('https://wa.me/34744475415')
    expect(html).not.toMatch(/tel:|mailto:|@gmail/i)
    expect(html).not.toContain(business.whatsapp.display)
    expect(html).not.toMatch(CALLES)
    for (const s of business.sedes) expect(html).toContain(s.mapsUrl)
    expect(html).toContain('Ver en Google')
    for (const dato of ['Tu localidad', 'Tipo de inmueble', 'Qué notas', 'Fotos']) expect(html).toContain(dato)
    expect(texto(html)).not.toMatch(PROHIBIDO)
  })

  it('nosotros: bases sin dirección y la frase de experiencia una sola vez', async () => {
    const html = await render(NosotrosTemplate, {
      sedes: SEDES,
      anios: 20,
      razonSocial: business.razonSocial,
      hrefInstrumentos: '/instrumentos/',
      hrefZonas: '/zonas/',
    })
    expect(html).toContain('Somos de aquí y')
    expect(html).toContain('+20 años')
    expect(html).toContain('más de 20 años')
    expect(html).not.toMatch(/(?<![+]|más de )20 años/)
    expect(html.match(/Nuestra experiencia nos avala/g)).toHaveLength(1)
    expect(html).not.toMatch(CALLES)
    expect(html).not.toMatch(/tel:|mailto:/)
    expect(texto(html)).not.toMatch(PROHIBIDO)
  })

  it('comunidades: enlaza a La Herradura y a la cámara de arquetas', async () => {
    const html = await render(ComunidadesTemplate, { faq: FAQ, anios: 20, enlaces: ENLACES })
    expect(html).toContain('href="/fontanero-la-herradura/"')
    expect(html).toContain('href="/instrumentos/camara-de-arquetas/"')
    expect(html).toContain('Arquetas sin localizar')
    expect(html).toContain('+20 años')
    expect(html).not.toMatch(/tel:|mailto:/)
    expect(texto(html)).not.toMatch(PROHIBIDO)
  })

  it('404: enlaza a inicio, servicios, zonas y WhatsApp', async () => {
    const html = await render(NoEncontradaTemplate)
    expect(html).toContain('Esta página')
    for (const href of ['href="/"', 'href="/servicios/"', 'href="/zonas/"', 'https://wa.me/34744475415']) expect(html).toContain(href)
  })

  it('404: la página no se indexa', async () => {
    const html = await render(NoEncontradaPagina)
    expect(html).toMatch(/<meta name="robots" content="noindex/)
  })
})
