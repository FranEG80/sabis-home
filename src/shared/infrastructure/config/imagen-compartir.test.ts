import { describe, expect, it } from 'vitest'
import { IMAGEN_COMPARTIR } from '@/shared/infrastructure/config/imagen-compartir.constants'
import { urlImagenCompartir } from '@/shared/infrastructure/config/imagen-compartir'

const sitio = 'https://sabishome.es'

describe('urlImagenCompartir', () => {
  it('sin dominio publicado, usa el dominio propio', () => {
    expect(urlImagenCompartir(sitio)).toBe(`${sitio}${IMAGEN_COMPARTIR.ruta}`)
    expect(urlImagenCompartir(sitio, '')).toBe(`${sitio}${IMAGEN_COMPARTIR.ruta}`)
  })
  it('con el dominio que da Vercel, usa ese: la imagen existe ahí aunque el propio no esté conectado', () => {
    expect(urlImagenCompartir(sitio, 'sabis-home.vercel.app')).toBe(`https://sabis-home.vercel.app${IMAGEN_COMPARTIR.ruta}`)
  })
})
