import type { Infer } from '@/shared/application/validation/validation.type'
import { v } from '@/shared/application/validation/validation'
import type { InstrumentoSlug } from '@/shared/domain/catalogo.type'

const INSTRUMENTOS = ['gas-trazador', 'geofono', 'termografia', 'camara-de-arquetas', 'medidor-de-humedad'] as const satisfies readonly InstrumentoSlug[]

const texto = v.string().trim().min(1)

/** Frontmatter de `src/content/instrumentos/*.md`. Lo usan la colección y el test de contenido. */
export const instrumentoSchema = v.object({
  slug: v.enum(INSTRUMENTOS),
  nombre: texto,
  titulo: texto,
  descripcion: texto.max(160),
  entradilla: texto,
  /** Para qué sirve, en una frase: cabecera del bloque de usos. */
  paraQue: texto,
  cuandoSeUsa: v.array(texto).min(2),
  /** Fichero dentro de `src/assets/fotos/`. */
  foto: texto.optional(),
  faq: v.array(v.object({ pregunta: texto, respuesta: texto })).min(3),
  orden: v.number().int(),
})

export type InstrumentoFrontmatter = Infer<typeof instrumentoSchema>
