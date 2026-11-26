import { z } from 'astro/zod'

import type {
  FieldErrors,
  Infer,
  Schema,
  ValidationResult,
} from '@/shared/application/validation/validation.type'

/** Builder de schemas. Es el único punto del proyecto que expone Zod. */
export const v = z

/** Para validar fuera de las actions: endpoints, respuestas de APIs, colas. */
export function validate<S extends Schema>(schema: S, raw: unknown): ValidationResult<Infer<S>> {
  const parsed = schema.safeParse(raw)
  if (parsed.success) return { ok: true, data: parsed.data }
  return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors as FieldErrors }
}
