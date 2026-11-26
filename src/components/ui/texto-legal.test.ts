import { experimental_AstroContainer as AstroContainer } from 'astro/container'
import { describe, expect, it } from 'vitest'
import AvisoLegal from '@/pages/aviso-legal.astro'
import PoliticaDeCookies from '@/pages/politica-de-cookies.astro'
import PoliticaDePrivacidad from '@/pages/politica-de-privacidad.astro'
import { business } from '@/shared/infrastructure/config/business'

const PROHIBIDO = /24 ?h|urgencia|mapfre|aseguradora|siniestro|\bdemo\b|lorem|pendiente|llam(ar|anos|enos)|\[|\]/i
const texto = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')

const render = async (pagina: Parameters<AstroContainer['renderToString']>[0]) => {
  const container = await AstroContainer.create()
  return container.renderToString(pagina)
}

const PAGINAS = [
  { nombre: 'aviso legal', pagina: AvisoLegal, ruta: '/aviso-legal/' },
  { nombre: 'privacidad', pagina: PoliticaDePrivacidad, ruta: '/politica-de-privacidad/' },
  { nombre: 'cookies', pagina: PoliticaDeCookies, ruta: '/politica-de-cookies/' },
]

describe('páginas legales', () => {
  for (const { nombre, pagina, ruta } of PAGINAS) {
    it(`${nombre}: identifica al titular con los datos de business`, async () => {
      const html = await render(pagina)
      expect(html).toContain(business.razonSocial)
      expect(html).toContain(business.nif)
      expect(html).toContain(business.domicilioSocial)
      expect(html).toContain('Última actualización:')
    })

    it(`${nombre}: indexable, con migas y sin enlaces tel:`, async () => {
      const html = await render(pagina)
      expect(html).not.toMatch(/<meta name="robots" content="noindex/)
      expect(html).toContain(`href="${ruta}"`)
      expect(html).toContain('BreadcrumbList')
      expect(html).not.toMatch(/tel:/)
    })

    it(`${nombre}: sin palabras prohibidas`, async () => {
      expect(texto(await render(pagina))).not.toMatch(PROHIBIDO)
    })
  }

  it('aviso legal: cita la LSSI, el CNAE y los datos registrales', async () => {
    const html = await render(AvisoLegal)
    expect(html).toContain('Ley 34/2002')
    expect(html).toContain(business.cnae)
    expect(html).toContain(business.datosRegistrales)
    expect(html).toContain(business.email)
  })

  it('privacidad: RGPD, LOPDGDD, derechos y reclamación ante la AEPD', async () => {
    const html = await render(PoliticaDePrivacidad)
    expect(html).toContain('2016/679')
    expect(html).toContain('3/2018')
    expect(html).toContain('AEPD')
    expect(html).toContain('href="https://www.aepd.es"')
    for (const derecho of ['acceso', 'rectificación', 'supresión', 'oposición', 'limitación', 'portabilidad']) expect(html).toContain(derecho)
    expect(html).toContain('WhatsApp (Meta)')
  })

  it('cookies: declara que no se usan cookies ni hace falta aviso', async () => {
    const html = await render(PoliticaDeCookies)
    expect(html).toContain('no utiliza cookies propias ni de terceros')
    expect(html).toContain('no te mostramos ningún aviso')
  })
})
