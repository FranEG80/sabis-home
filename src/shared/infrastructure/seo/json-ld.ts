import type { Miga } from '@/shared/application/dto/miga.type'
import type { ZonaSlug } from '@/shared/domain/catalogo.type'
import type { Business, Sede } from '@/shared/infrastructure/config/business.type'

const ZONAS: ZonaSlug[] = [
  'motril',
  'salobrena',
  'almunecar',
  'la-herradura',
  'castell-de-ferro',
  'alpujarra',
]

const NOMBRES_ZONA: Record<ZonaSlug, string> = {
  motril: 'Motril',
  salobrena: 'Salobreña',
  almunecar: 'Almuñécar',
  'la-herradura': 'La Herradura',
  'castell-de-ferro': 'Castell de Ferro',
  alpujarra: 'Alpujarra',
}

const DIAS: Record<string, string[]> = {
  'Lunes a viernes': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  'Lunes a sábado': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  Sábados: ['Saturday'],
  Domingos: ['Sunday'],
}

const orgId = (site: string) => `${site}/#organizacion`
const sedeId = (site: string, id: Sede['id']) => `${site}/#sede-${id}`
const absoluta = (site: string, href: string) => (href.startsWith('http') ? href : `${site}${href}`)

export const organizationLd = (b: Business, site: string): object => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': orgId(site),
  name: b.nombreComercial,
  legalName: b.razonSocial,
  taxID: b.nif,
  email: b.email,
  url: `${site}/`,
  logo: `${site}/brand/logo.png`,
  subOrganization: b.sedes.map((s) => ({ '@id': sedeId(site, s.id) })),
})

export const plumberLd = (
  b: Business,
  sede: Sede,
  site: string,
  nombresZona: Record<ZonaSlug, string>,
): object => ({
  '@context': 'https://schema.org',
  '@type': 'Plumber',
  '@id': sedeId(site, sede.id),
  name: b.nombreComercial,
  telephone: b.whatsapp.e164,
  email: b.email,
  url: `${site}/`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: sede.calle,
    postalCode: sede.codigoPostal,
    addressLocality: sede.localidad,
    addressRegion: sede.provincia,
    addressCountry: sede.pais,
  },
  geo: { '@type': 'GeoCoordinates', latitude: sede.geo.lat, longitude: sede.geo.lng },
  sameAs: [sede.mapsUrl],
  areaServed: sede.zonasAtendidas.map((z) => ({ '@type': 'City', name: nombresZona[z] })),
  openingHoursSpecification: b.horario.map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: DIAS[h.dias] ?? [],
    opens: h.abre,
    closes: h.cierra,
  })),
  parentOrganization: { '@id': orgId(site) },
})

export const serviceLd = (
  p: { nombre: string; descripcion: string; url: string },
  site: string,
): object => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: p.nombre,
  description: p.descripcion,
  url: absoluta(site, p.url),
  provider: { '@id': orgId(site) },
  areaServed: ZONAS.map((z) => ({ '@type': 'City', name: NOMBRES_ZONA[z] })),
})

export const breadcrumbLd = (migas: Miga[], site: string): object => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: migas.map((m, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: m.nombre,
    item: absoluta(site, m.href),
  })),
})

export const faqLd = (preguntas: { pregunta: string; respuesta: string }[]): object => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: preguntas.map((q) => ({
    '@type': 'Question',
    name: q.pregunta,
    acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
  })),
})
