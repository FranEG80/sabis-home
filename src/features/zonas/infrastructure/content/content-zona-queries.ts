import { nombreLocativo } from '@/features/zonas/domain/zonas.constants'
import { getCollection, getEntry } from 'astro:content'
import type { SedeDTO, ZonaDTO, ZonaResumenDTO } from '@/features/zonas/application/dto/zona-dto.type'
import type { ZonaQueries } from '@/features/zonas/application/ports/zona-queries.type'
import type { ZonaFrontmatter } from '@/features/zonas/application/schemas/zona-schema'
import {
  LEMA_INSTRUMENTO,
  NOMBRE_INSTRUMENTO,
  NOMBRE_SERVICIO,
  hrefInstrumento,
  hrefServicio,
  hrefZona,
} from '@/shared/domain/catalogo.constants'
import type { ZonaSlug } from '@/shared/domain/catalogo.type'
import { business } from '@/shared/infrastructure/config/business'
import type { Sede } from '@/shared/infrastructure/config/business.type'

const resumen = (d: Pick<ZonaFrontmatter, 'slug' | 'nombre' | 'comarca'>): ZonaResumenDTO => ({
  slug: d.slug,
  nombre: d.nombre,
  locativo: nombreLocativo(d.slug),
  comarca: d.comarca,
  href: hrefZona(d.slug),
})

const ordenadas = async () => (await getCollection('zonas')).map((e) => e.data).sort((a, b) => a.orden - b.orden)

const sedeDto = (sede: Sede, todas: ZonaFrontmatter[]): SedeDTO => ({
  id: sede.id,
  localidad: sede.localidad,
  direccion: `${sede.calle}, ${sede.codigoPostal} ${sede.localidad}`,
  mapsUrl: sede.mapsUrl,
  zonas: todas.filter((z) => sede.zonasAtendidas.includes(z.slug)).map(resumen),
})

const zonaDe = (todas: ZonaFrontmatter[], slug: ZonaSlug) => {
  const zona = todas.find((z) => z.slug === slug)
  if (!zona) throw new Error(`Zona cercana sin fichero: ${slug}`)
  return zona
}

const sedePorId = (id: Sede['id']) => {
  const sede = business.sedes.find((s) => s.id === id)
  if (!sede) throw new Error(`Sede desconocida: ${id}`)
  return sede
}

export const contentZonaQueries: ZonaQueries = {
  async listar() {
    return (await ordenadas()).map(resumen)
  },

  async obtener(slug: ZonaSlug) {
    const entrada = await getEntry('zonas', slug)
    if (!entrada) return null
    const d = entrada.data
    const todas = await ordenadas()
    const zona: ZonaDTO = {
      ...resumen(d),
      titulo: d.titulo,
      descripcion: d.descripcion,
      entradilla: d.entradilla,
      enfoque: d.enfoque,
      publico: d.publico,
      sede: sedeDto(sedePorId(d.sede), todas),
      sintomas: d.sintomas,
      instrumentos: d.instrumentos.map((s) => ({
        slug: s,
        nombre: NOMBRE_INSTRUMENTO[s],
        lema: LEMA_INSTRUMENTO[s],
        href: hrefInstrumento(s),
      })),
      servicios: d.servicios.map((s) => ({ slug: s, nombre: NOMBRE_SERVICIO[s], href: hrefServicio(s) })),
      faq: d.faq,
      cercanas: d.cercanas.map((s) => resumen(zonaDe(todas, s))),
      orden: d.orden,
      html: entrada.rendered?.html ?? '',
    }
    return zona
  },

  async sedes() {
    const todas = await ordenadas()
    return business.sedes.map((s) => sedeDto(s, todas))
  },
}
