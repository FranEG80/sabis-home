import type { SedeDTO, ZonaDTO, ZonaResumenDTO } from '@/features/zonas/application/dto/zona-dto.type'
import type { ZonaSlug } from '@/shared/domain/catalogo.type'

export type ZonaQueries = {
  /** Todas las zonas, en el orden del frontmatter. */
  listar(): Promise<ZonaResumenDTO[]>
  obtener(slug: ZonaSlug): Promise<ZonaDTO | null>
  /** Las dos sedes con las zonas que atiende cada una. */
  sedes(): Promise<SedeDTO[]>
}
