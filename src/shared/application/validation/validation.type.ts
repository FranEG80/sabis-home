import type { z } from 'astro/zod'

export type Schema<T = unknown> = z.ZodType<T>
export type Infer<S extends Schema> = z.infer<S>
export type FieldErrors = Record<string, string[]>

export type ValidationResult<T> = { ok: true; data: T } | { ok: false; fieldErrors: FieldErrors }
