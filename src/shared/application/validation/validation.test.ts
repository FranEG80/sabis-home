import { describe, expect, it } from 'vitest'
import { v, validate } from '@/shared/application/validation/validation'

describe('validate', () => {
  const schema = v.object({ nombre: v.string().min(1) })
  it('devuelve los datos si son válidos', () => {
    expect(validate(schema, { nombre: 'Motril' })).toEqual({ ok: true, data: { nombre: 'Motril' } })
  })
  it('devuelve errores por campo si no lo son', () => {
    const r = validate(schema, { nombre: '' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.fieldErrors)).toEqual(['nombre'])
  })
})
