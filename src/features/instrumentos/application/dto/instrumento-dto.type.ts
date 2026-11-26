import type { InstrumentoSlug, ServicioSlug } from '@/shared/domain/catalogo.type'

export type InstrumentoResumenDTO = {
  slug: InstrumentoSlug
  nombre: string
  /** Frase corta del lienzo (`LEMA_INSTRUMENTO`). */
  lema: string
  entradilla: string
  /** Fichero de `src/assets/fotos/`, si el instrumento tiene foto. */
  foto?: string
  href: string
}

export type EnlaceServicioDTO = { slug: ServicioSlug; nombre: string; href: string }
export type PreguntaDTO = { pregunta: string; respuesta: string }

/** Frontmatter del instrumento con los enlaces ya resueltos, más `href` y el cuerpo en HTML. */
export type InstrumentoDTO = InstrumentoResumenDTO & {
  titulo: string
  descripcion: string
  paraQue: string
  cuandoSeUsa: string[]
  faq: PreguntaDTO[]
  /** Servicios que usan este instrumento, en su orden. */
  servicios: EnlaceServicioDTO[]
  /** Los demás instrumentos, en orden. */
  otros: InstrumentoResumenDTO[]
  orden: number
  html: string
}
