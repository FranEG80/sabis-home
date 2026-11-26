import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'

/** Técnicas de la home: tres con foto (lienzo B) y el resto en celdas de texto. */
export type TecnicasHomeDTO = { conFoto: InstrumentoResumenDTO[]; sinFoto: InstrumentoResumenDTO[] }

/** Servicios de fontanería como lista; «Otros servicios» aparte, como línea «Y también…». */
export type ServiciosHomeDTO = { principales: ServicioResumenDTO[]; otros: ServicioResumenDTO | undefined }
