import { nombreLocativo } from '@/features/zonas/domain/zonas.constants'
import { getCollection, getEntry } from 'astro:content'
import type { ServicioDTO, ServicioResumenDTO, BaseServicioDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import type { ServicioQueries } from '@/features/servicios/application/ports/servicio-queries.type'
import type { ServicioFrontmatter } from '@/features/servicios/application/schemas/servicio-schema'
import { LEMA_INSTRUMENTO, NOMBRE_INSTRUMENTO, NOMBRE_ZONA, hrefInstrumento, hrefServicio, hrefZona } from '@/shared/domain/catalogo.constants'
import type { ServicioSlug } from '@/shared/domain/catalogo.type'
import { business } from '@/shared/infrastructure/config/business'

const resumen = (d: ServicioFrontmatter): ServicioResumenDTO => ({
  slug: d.slug,
  nombre: d.nombre,
  entradilla: d.entradilla,
  destacado: d.destacado,
  href: hrefServicio(d.slug),
})

const ordenados = async () => (await getCollection('servicios')).map((e) => e.data).sort((a, b) => a.orden - b.orden)

const bases = (): BaseServicioDTO[] =>
  business.sedes.map((s) => ({
    id: s.id,
    localidad: s.localidad,
    zonas: s.zonasAtendidas.map((z) => ({ slug: z, nombre: NOMBRE_ZONA[z], locativo: nombreLocativo(z), href: hrefZona(z) })),
  }))

export const contentServicioQueries: ServicioQueries = {
  async listar() {
    return (await ordenados()).map(resumen)
  },

  async obtener(slug: ServicioSlug) {
    const entrada = await getEntry('servicios', slug)
    if (!entrada) return null
    const d = entrada.data
    const servicio: ServicioDTO = {
      ...resumen(d),
      titulo: d.titulo,
      descripcion: d.descripcion,
      instrumentos: d.instrumentos.map((s) => ({
        slug: s,
        nombre: NOMBRE_INSTRUMENTO[s],
        lema: LEMA_INSTRUMENTO[s],
        href: hrefInstrumento(s),
      })),
      faq: d.faq,
      bases: bases(),
      otros: (await ordenados()).filter((s) => s.slug !== d.slug).map(resumen),
      orden: d.orden,
      html: entrada.rendered?.html ?? '',
    }
    return servicio
  },

  async bases() {
    return bases()
  },
}
