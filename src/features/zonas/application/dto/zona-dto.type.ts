import type { InstrumentoSlug, ServicioSlug, ZonaSlug } from '@/shared/domain/catalogo.type'

export type Comarca = 'Costa Tropical' | 'Alpujarra'

export type ZonaResumenDTO = {
  slug: ZonaSlug
  nombre: string
  /** El nombre tras «en»: «Motril», «la Alpujarra». */
  locativo: string
  comarca: Comarca
  href: string
}

export type SedeDTO = {
  id: 'motril' | 'almunecar'
  localidad: string
  /** Dirección postal sin número de portal, tal cual la da el cliente. */
  direccion: string
  mapsUrl: string
  zonas: ZonaResumenDTO[]
}

export type EnlaceInstrumentoDTO = { slug: InstrumentoSlug; nombre: string; lema: string; href: string }
export type EnlaceServicioDTO = { slug: ServicioSlug; nombre: string; href: string }
export type PreguntaDTO = { pregunta: string; respuesta: string }

/** Frontmatter de la zona con los enlaces ya resueltos, más `href` y el cuerpo en HTML. */
export type ZonaDTO = ZonaResumenDTO & {
  titulo: string
  descripcion: string
  entradilla: string
  enfoque: string
  publico: 'particulares' | 'comunidades' | 'mixto'
  sede: SedeDTO
  sintomas: string[]
  instrumentos: EnlaceInstrumentoDTO[]
  servicios: EnlaceServicioDTO[]
  faq: PreguntaDTO[]
  cercanas: ZonaResumenDTO[]
  orden: number
  html: string
}
