import type { ZonaQueries } from '@/features/zonas/application/ports/zona-queries.type'
import { contentZonaQueries } from '@/features/zonas/infrastructure/content/content-zona-queries'

export const getZonasModule = (): { queries: ZonaQueries } => ({ queries: contentZonaQueries })
