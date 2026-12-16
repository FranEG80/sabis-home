// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { marcarPieza } from '@/components/site/transicion-foto.client'

const ALTO = 800
const pieza = (ruta: string, top: number) => {
  const el = document.createElement('div')
  el.dataset.transicion = ruta
  el.getBoundingClientRect = () => ({ top, bottom: top + 300 }) as DOMRect
  document.body.append(el)
  return el
}
const marcadas = () => [...document.querySelectorAll<HTMLElement>('[data-en-transicion]')].map((e) => e.dataset.transicion)

describe('marcarPieza', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('marca solo la tarjeta de la página de destino, aunque la portada estuviera marcada', () => {
    pieza('/instrumentos/geofono', 0).toggleAttribute('data-en-transicion', true)
    pieza('/instrumentos/termografia', 400)
    marcarPieza(document, { actual: '/instrumentos/geofono', destino: '/instrumentos/termografia', altoVentana: ALTO })
    expect(marcadas()).toEqual(['/instrumentos/termografia'])
  })

  it('si el destino no tiene tarjeta aquí, marca la portada de la página actual', () => {
    pieza('/instrumentos/geofono', 0)
    pieza('/instrumentos/termografia', 400).toggleAttribute('data-en-transicion', true)
    marcarPieza(document, { actual: '/instrumentos/geofono', destino: '/instrumentos', altoVentana: ALTO })
    expect(marcadas()).toEqual(['/instrumentos/geofono'])
  })

  it('si la tarjeta de destino existe pero no se ve, marca la portada (atrás entre dos instrumentos)', () => {
    pieza('/instrumentos/termografia', 0)
    pieza('/instrumentos/geofono', 2000)
    marcarPieza(document, { actual: '/instrumentos/termografia', destino: '/instrumentos/geofono', altoVentana: ALTO })
    expect(marcadas()).toEqual(['/instrumentos/termografia'])
  })

  it('con dos piezas de la misma ruta a la vista (mapa y tarjeta), marca la pulsada', () => {
    pieza('/fontanero-motril', 100)
    const tarjeta = pieza('/fontanero-motril', 500)
    marcarPieza(document, { actual: '/zonas', destino: '/fontanero-motril', altoVentana: ALTO, pulsada: tarjeta })
    expect([...document.querySelectorAll('[data-en-transicion]')]).toEqual([tarjeta])
  })

  it('no marca una foto que está fuera de la ventana', () => {
    pieza('/instrumentos/geofono', 2000)
    marcarPieza(document, { actual: '/', destino: '/instrumentos/geofono', altoVentana: ALTO })
    expect(marcadas()).toEqual([])
  })
})
