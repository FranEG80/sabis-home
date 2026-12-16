import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import type { InstrumentoSlug } from '@/shared/domain/catalogo.type'
import type { ServiciosHomeDTO, TecnicasHomeDTO } from '@/features/home/application/dto/home-dto.type'

/** Técnicas que la home muestra en celda grande (lienzo B); el resto van en celda apaisada. */
export const TECNICAS_GRANDES = ['geofono', 'termografia', 'camara-de-arquetas'] as const satisfies readonly InstrumentoSlug[]

export const repartirTecnicas = (instrumentos: InstrumentoResumenDTO[]): TecnicasHomeDTO => {
  const sinFoto = instrumentos.find((i) => !i.foto)
  if (sinFoto) throw new Error(`El instrumento ${sinFoto.slug} necesita foto en la home`)
  const grandes = TECNICAS_GRANDES.map((slug) => {
    const instrumento = instrumentos.find((i) => i.slug === slug)
    if (!instrumento) throw new Error(`Falta el instrumento ${slug} para la home`)
    return instrumento
  })
  const apaisadas = instrumentos.filter((i) => !(TECNICAS_GRANDES as readonly string[]).includes(i.slug))
  return { grandes, apaisadas }
}

/** Los servicios de fontanería como lista; «Otros servicios» aparte, como línea «Y también…». */
export const repartirServicios = (servicios: ServicioResumenDTO[]): ServiciosHomeDTO => ({
  principales: servicios.filter((s) => s.slug !== 'otros-servicios'),
  otros: servicios.find((s) => s.slug === 'otros-servicios'),
})
