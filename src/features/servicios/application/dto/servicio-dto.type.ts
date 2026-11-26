import type { InstrumentoSlug, ServicioSlug, ZonaSlug } from '@/shared/domain/catalogo.type'

export type ServicioResumenDTO = {
  slug: ServicioSlug
  nombre: string
  entradilla: string
  destacado: boolean
  href: string
}

export type EnlaceInstrumentoDTO = { slug: InstrumentoSlug; nombre: string; lema: string; href: string }
/** Zona enlazada desde el servicio: `locativo` es el nombre tras «en» («la Alpujarra»). */
export type EnlaceZonaDTO = { slug: ZonaSlug; nombre: string; locativo: string; href: string }
/** Base de trabajo (no es local de atención) con las zonas que cubre, para el bloque «Dónde trabajamos». */
export type BaseServicioDTO = { id: 'motril' | 'almunecar'; localidad: string; zonas: EnlaceZonaDTO[] }
export type PreguntaDTO = { pregunta: string; respuesta: string }

/** Frontmatter del servicio con los enlaces ya resueltos, más `href` y el cuerpo en HTML. */
export type ServicioDTO = ServicioResumenDTO & {
  titulo: string
  descripcion: string
  instrumentos: EnlaceInstrumentoDTO[]
  faq: PreguntaDTO[]
  bases: BaseServicioDTO[]
  /** Los demás servicios, en orden. */
  otros: ServicioResumenDTO[]
  orden: number
  html: string
}
