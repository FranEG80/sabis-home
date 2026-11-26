import type { InstrumentoDTO, InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { InstrumentoSlug } from '@/shared/domain/catalogo.type'

export type InstrumentoQueries = {
  /** Todos los instrumentos, en el orden del frontmatter. */
  listar(): Promise<InstrumentoResumenDTO[]>
  obtener(slug: InstrumentoSlug): Promise<InstrumentoDTO | null>
}
