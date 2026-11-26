// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { initMenu } from '@/shared/presentation/site/menu.client'

function montar() {
  document.body.innerHTML = `
    <header data-menu>
      <nav>
        <ul>
          <li>
            <button type="button" aria-expanded="false" aria-controls="sub-servicios" data-desplegable>Servicios</button>
            <ul id="sub-servicios" hidden><li><a href="/servicios/reparaciones/">Reparaciones</a></li></ul>
          </li>
        </ul>
      </nav>
    </header>
    <p id="fuera">Fuera</p>`
  const root = document.querySelector('[data-menu]') as HTMLElement
  initMenu(root)
  const boton = root.querySelector('button') as HTMLButtonElement
  const sub = document.getElementById('sub-servicios') as HTMLElement
  return { boton, sub }
}

const tecla = (el: Element, key: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))

describe('initMenu', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('Enter en el botón abre el submenú', () => {
    const { boton, sub } = montar()
    boton.focus()
    tecla(boton, 'Enter')
    expect(boton.getAttribute('aria-expanded')).toBe('true')
    expect(sub.hidden).toBe(false)
  })

  it('Espacio en el botón abre el submenú', () => {
    const { boton, sub } = montar()
    tecla(boton, ' ')
    expect(boton.getAttribute('aria-expanded')).toBe('true')
    expect(sub.hidden).toBe(false)
  })

  it('Escape cierra y devuelve el foco al botón', () => {
    const { boton, sub } = montar()
    tecla(boton, 'Enter')
    const enlace = sub.querySelector('a') as HTMLAnchorElement
    enlace.focus()
    tecla(enlace, 'Escape')
    expect(boton.getAttribute('aria-expanded')).toBe('false')
    expect(sub.hidden).toBe(true)
    expect(document.activeElement).toBe(boton)
  })

  it('clic fuera cierra', () => {
    const { boton, sub } = montar()
    boton.click()
    expect(boton.getAttribute('aria-expanded')).toBe('true')
    ;(document.getElementById('fuera') as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(boton.getAttribute('aria-expanded')).toBe('false')
    expect(sub.hidden).toBe(true)
  })
})
