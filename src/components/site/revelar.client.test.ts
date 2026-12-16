// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initRevelar } from '@/components/site/revelar.client'

type Aviso = (entradas: { isIntersecting: boolean; target: Element }[]) => void

describe('initRevelar', () => {
  let avisar: Aviso
  const observe = vi.fn()
  const unobserve = vi.fn()

  const pieza = (top: number, html = '<div data-entra></div>') => {
    const caja = document.createElement('main')
    caja.innerHTML = html
    document.body.append(caja)
    const el = caja.querySelector('[data-entra], h2, li') as HTMLElement
    el.getBoundingClientRect = () => ({ top }) as DOMRect
    return el
  }
  const ABAJO = 5000

  beforeEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
    window.IntersectionObserver = class {
      constructor(aviso: Aviso) {
        avisar = aviso
      }
      observe = observe
      unobserve = unobserve
    } as unknown as typeof IntersectionObserver
  })

  it('oculta lo que está por debajo de la ventana y lo muestra una sola vez al verse', () => {
    const el = pieza(ABAJO)
    initRevelar(window)
    expect(el.dataset.revelar).toBe('pendiente')
    avisar([{ isIntersecting: false, target: el }])
    expect(el.dataset.revelar).toBe('pendiente')
    avisar([{ isIntersecting: true, target: el }])
    expect(el.dataset.revelar).toBe('visto')
    expect(unobserve).toHaveBeenCalledWith(el)
  })

  it('no toca lo que ya se ve al cargar', () => {
    const el = pieza(100)
    initRevelar(window)
    expect(el.dataset.revelar).toBeUndefined()
    expect(observe).not.toHaveBeenCalled()
  })

  it('escalona lo que entra a la vez y respeta el orden ya puesto', () => {
    const [a, b] = [pieza(ABAJO), pieza(ABAJO)]
    const marca = pieza(ABAJO, '<div data-entra style="--orden:3"></div>')
    initRevelar(window)
    avisar([a, marca, b].map((target) => ({ isIntersecting: true, target })))
    expect([a, marca, b].map((el) => el.style.getPropertyValue('--orden'))).toEqual(['0', '3', '1'])
  })

  it('incluye los títulos y las tarjetas de lista, pero no el texto largo', () => {
    const titulo = pieza(ABAJO, '<section><h2>Título</h2></section>')
    const tarjeta = pieza(ABAJO, '<section><ul><li>Tarjeta</li></ul></section>')
    const prosa = pieza(ABAJO, '<section><div class="prosa"><h2>Texto</h2></div></section>')
    initRevelar(window)
    expect(titulo.dataset.entra).toBe('titulo')
    expect(tarjeta.dataset.entra).toBe('')
    expect(prosa.dataset.entra).toBeUndefined()
  })
})
