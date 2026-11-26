import type { Infer } from '@/shared/application/validation/validation.type'
import { v } from '@/shared/application/validation/validation'
import type { InstrumentoSlug, ServicioSlug, ZonaSlug } from '@/shared/domain/catalogo.type'

const ZONAS = ['motril', 'salobrena', 'almunecar', 'la-herradura', 'castell-de-ferro', 'alpujarra'] as const satisfies readonly ZonaSlug[]
const INSTRUMENTOS = ['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const satisfies readonly InstrumentoSlug[]
const SERVICIOS = [
  'localizacion-de-fugas',
  'reparaciones',
  'mantenimiento',
  'instalaciones-de-fontaneria',
  'otros-servicios',
] as const satisfies readonly ServicioSlug[]

const texto = v.string().trim().min(1)

/** Frontmatter de `src/content/zonas/*.md`. Lo usan la colección y el test de contenido. */
export const zonaSchema = v.object({
  slug: v.enum(ZONAS),
  nombre: texto,
  comarca: v.enum(['Costa Tropical', 'Alpujarra']),
  titulo: texto,
  descripcion: texto.max(160),
  entradilla: texto,
  enfoque: texto,
  publico: v.enum(['particulares', 'comunidades', 'mixto']),
  sede: v.enum(['motril', 'almunecar']),
  sintomas: v.array(texto).min(3),
  instrumentos: v.array(v.enum(INSTRUMENTOS)).min(2),
  servicios: v.array(v.enum(SERVICIOS)).min(2),
  faq: v.array(v.object({ pregunta: texto, respuesta: texto })).min(3),
  cercanas: v.array(v.enum(ZONAS)).min(2),
  orden: v.number().int(),
})

export type ZonaFrontmatter = Infer<typeof zonaSchema>
