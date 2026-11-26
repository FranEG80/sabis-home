import type { BaseServicioDTO, ServicioDTO, ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import type { ServicioSlug } from '@/shared/domain/catalogo.type'

export type ServicioQueries = {
  /** Todos los servicios, en el orden del frontmatter (el destacado primero). */
  listar(): Promise<ServicioResumenDTO[]>
  obtener(slug: ServicioSlug): Promise<ServicioDTO | null>
  /** Las dos bases de trabajo con las zonas que cubre cada una. */
  bases(): Promise<BaseServicioDTO[]>
}
