import { getCollection, getEntry } from 'astro:content'
import type { InstrumentoDTO, InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { InstrumentoQueries } from '@/features/instrumentos/application/ports/instrumento-queries.type'
import type { InstrumentoFrontmatter } from '@/features/instrumentos/application/schemas/instrumento-schema'
import { LEMA_INSTRUMENTO, NOMBRE_SERVICIO, hrefInstrumento, hrefServicio } from '@/shared/domain/catalogo.constants'
import type { InstrumentoSlug } from '@/shared/domain/catalogo.type'

const resumen = (d: InstrumentoFrontmatter): InstrumentoResumenDTO => ({
  slug: d.slug,
  nombre: d.nombre,
  lema: LEMA_INSTRUMENTO[d.slug],
  entradilla: d.entradilla,
  foto: d.foto,
  href: hrefInstrumento(d.slug),
})

const ordenados = async () => (await getCollection('instrumentos')).map((e) => e.data).sort((a, b) => a.orden - b.orden)

/** Servicios cuyo frontmatter lista el instrumento: el enlace se mantiene desde un solo sitio. */
const serviciosQueLoUsan = async (slug: InstrumentoSlug) =>
  (await getCollection('servicios'))
    .map((e) => e.data)
    .filter((s) => s.instrumentos.includes(slug))
    .sort((a, b) => a.orden - b.orden)
    .map((s) => ({ slug: s.slug, nombre: NOMBRE_SERVICIO[s.slug], href: hrefServicio(s.slug) }))

export const contentInstrumentoQueries: InstrumentoQueries = {
  async listar() {
    return (await ordenados()).map(resumen)
  },

  async obtener(slug: InstrumentoSlug) {
    const entrada = await getEntry('instrumentos', slug)
    if (!entrada) return null
    const d = entrada.data
    const instrumento: InstrumentoDTO = {
      ...resumen(d),
      titulo: d.titulo,
      descripcion: d.descripcion,
      paraQue: d.paraQue,
      cuandoSeUsa: d.cuandoSeUsa,
      faq: d.faq,
      servicios: await serviciosQueLoUsan(slug),
      otros: (await ordenados()).filter((i) => i.slug !== d.slug).map(resumen),
      orden: d.orden,
      html: entrada.rendered?.html ?? '',
    }
    return instrumento
  },
}
