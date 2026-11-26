import type { InstrumentoQueries } from '@/features/instrumentos/application/ports/instrumento-queries.type'
import { contentInstrumentoQueries } from '@/features/instrumentos/infrastructure/content/content-instrumento-queries'

export const getInstrumentosModule = (): { queries: InstrumentoQueries } => ({ queries: contentInstrumentoQueries })
