import type { Infer } from '@/shared/application/validation/validation.type'
import { v } from '@/shared/application/validation/validation'
import type { InstrumentoSlug, ServicioSlug } from '@/shared/domain/catalogo.type'

const SERVICIOS = [
  'localizacion-de-fugas',
  'reparaciones',
  'mantenimiento',
  'instalaciones-de-fontaneria',
  'otros-servicios',
] as const satisfies readonly ServicioSlug[]
const INSTRUMENTOS = ['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const satisfies readonly InstrumentoSlug[]

const texto = v.string().trim().min(1)

/** Frontmatter de `src/content/servicios/*.md`. Lo usan la colección y el test de contenido. */
export const servicioSchema = v.object({
  slug: v.enum(SERVICIOS),
  nombre: texto,
  titulo: texto,
  descripcion: texto.max(160),
  entradilla: texto,
  destacado: v.boolean(),
  instrumentos: v.array(v.enum(INSTRUMENTOS)).min(1),
  faq: v.array(v.object({ pregunta: texto, respuesta: texto })).min(3),
  orden: v.number().int(),
})

export type ServicioFrontmatter = Infer<typeof servicioSchema>
