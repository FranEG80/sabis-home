import { describe, expect, it } from 'vitest'
import { experienciaDestacada, experienciaEnTexto } from '@/shared/domain/experiencia'

describe('experiencia', () => {
  it('como dato destacado lleva el signo «+»', () => {
    expect(experienciaDestacada(20)).toBe('+20 años')
  })

  it('en texto corrido dice «más de»', () => {
    expect(experienciaEnTexto(20)).toBe('más de 20 años')
  })
})
