import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import type { InstrumentoSlug } from '@/shared/domain/catalogo.type'
import type { ServiciosHomeDTO, TecnicasHomeDTO } from '@/features/home/application/dto/home-dto.type'

/** Técnicas que la home muestra con foto (lienzo B); el resto van en celdas de texto. */
export const TECNICAS_CON_FOTO = ['geofono', 'termografia', 'camara-de-arquetas'] as const satisfies readonly InstrumentoSlug[]

export const repartirTecnicas = (instrumentos: InstrumentoResumenDTO[]): TecnicasHomeDTO => {
  const conFoto = TECNICAS_CON_FOTO.map((slug) => {
    const instrumento = instrumentos.find((i) => i.slug === slug)
    if (!instrumento) throw new Error(`Falta el instrumento ${slug} para la home`)
    if (!instrumento.foto) throw new Error(`El instrumento ${slug} necesita foto en la home`)
    return instrumento
  })
  const sinFoto = instrumentos.filter((i) => !(TECNICAS_CON_FOTO as readonly string[]).includes(i.slug))
  return { conFoto, sinFoto }
}

/** Los servicios de fontanería como lista; «Otros servicios» aparte, como línea «Y también…». */
export const repartirServicios = (servicios: ServicioResumenDTO[]): ServiciosHomeDTO => ({
  principales: servicios.filter((s) => s.slug !== 'otros-servicios'),
  otros: servicios.find((s) => s.slug === 'otros-servicios'),
})
