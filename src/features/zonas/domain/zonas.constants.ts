import type { ZonaSlug } from '@/shared/domain/catalogo.type'

export const NOMBRE_ZONA = {
  motril: 'Motril',
  salobrena: 'Salobreña',
  almunecar: 'Almuñécar',
  'la-herradura': 'La Herradura',
  'castell-de-ferro': 'Castell de Ferro',
  alpujarra: 'Alpujarra',
} as const satisfies Record<ZonaSlug, string>
