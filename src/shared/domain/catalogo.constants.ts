import type { InstrumentoSlug, ServicioSlug, ZonaSlug } from '@/shared/domain/catalogo.type'

export const NOMBRE_ZONA = {
  motril: 'Motril',
  salobrena: 'Salobreña',
  almunecar: 'Almuñécar',
  'la-herradura': 'La Herradura',
  'castell-de-ferro': 'Castell de Ferro',
  alpujarra: 'Alpujarra',
} as const satisfies Record<ZonaSlug, string>

/** Zonas principales: las del mapa de baldosas de la Costa Tropical, en el orden en que se listan. */
export const ZONAS_PRINCIPALES = ['motril', 'salobrena', 'almunecar', 'la-herradura'] as const satisfies readonly ZonaSlug[]
/** Zonas que también atendemos, listadas aparte («Otras zonas»). */
export const ZONAS_OTRAS = ['castell-de-ferro', 'alpujarra'] as const satisfies readonly ZonaSlug[]
/** Orden de todas las zonas: primero las principales. */
export const ORDEN_ZONAS: readonly ZonaSlug[] = [...ZONAS_PRINCIPALES, ...ZONAS_OTRAS]
export const esZonaPrincipal = (slug: ZonaSlug): boolean => (ZONAS_PRINCIPALES as readonly ZonaSlug[]).includes(slug)

export const NOMBRE_SERVICIO = {
  'localizacion-de-fugas': 'Localización de fugas',
  reparaciones: 'Reparaciones',
  mantenimiento: 'Mantenimiento',
  'instalaciones-de-fontaneria': 'Instalaciones de fontanería',
  'otros-servicios': 'Otros servicios',
} as const satisfies Record<ServicioSlug, string>

export const NOMBRE_INSTRUMENTO = {
  'gas-trazador': 'Gas trazador',
  geofono: 'Geófono',
  termografia: 'Termografía',
  'camara-de-arquetas': 'Cámara de arquetas',
  'medidor-de-humedad': 'Medidor de humedad',
} as const satisfies Record<InstrumentoSlug, string>

/** Frase corta de cada instrumento (lienzo B). */
export const LEMA_INSTRUMENTO = {
  'gas-trazador': 'Para tuberías de presión, también enterradas.',
  geofono: 'Escuchamos el agua que se escapa.',
  termografia: 'Localizamos la tubería por temperatura.',
  'camara-de-arquetas': 'Recorremos el saneamiento y marcamos el punto con un localizador inalámbrico.',
  'medidor-de-humedad': 'Medimos hasta dónde llega la humedad.',
} as const satisfies Record<InstrumentoSlug, string>

export const hrefServicio = (slug: ServicioSlug) => `/servicios/${slug}/`
export const hrefInstrumento = (slug: InstrumentoSlug) => `/instrumentos/${slug}/`
export const hrefZona = (slug: string) => `/fontanero-${slug}/`
