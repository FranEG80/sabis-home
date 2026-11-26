import { NOMBRE_ZONA } from '@/shared/domain/catalogo.constants'
import type { ZonaSlug } from '@/shared/domain/catalogo.type'

/** Cómo se nombra la zona detrás de «en»: «en Motril», «en la Alpujarra». */
export const nombreLocativo = (slug: ZonaSlug): string =>
  slug === 'alpujarra' ? `la ${NOMBRE_ZONA[slug]}` : NOMBRE_ZONA[slug]
