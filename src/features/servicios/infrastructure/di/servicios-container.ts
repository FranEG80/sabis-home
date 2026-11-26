import type { ServicioQueries } from '@/features/servicios/application/ports/servicio-queries.type'
import { contentServicioQueries } from '@/features/servicios/infrastructure/content/content-servicio-queries'

export const getServiciosModule = (): { queries: ServicioQueries } => ({ queries: contentServicioQueries })
