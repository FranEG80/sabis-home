import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'

/** Técnicas de la home: todas con foto, tres en celda grande (lienzo B) y el resto en celda apaisada. */
export type TecnicasHomeDTO = { grandes: InstrumentoResumenDTO[]; apaisadas: InstrumentoResumenDTO[] }

/** Servicios de fontanería como lista; «Otros servicios» aparte, como línea «Y también…». */
export type ServiciosHomeDTO = { principales: ServicioResumenDTO[]; otros: ServicioResumenDTO | undefined }
