// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { initMenu } from '@/components/site/menu.client'

function montar() {
  document.body.innerHTML = `
    <header data-menu>
      <nav>
        <ul>
          <li>
            <button type="button" aria-controls="sub-servicios" data-desplegable>Servicios</button>
            <ul id="sub-servicios"><li><a href="/servicios/reparaciones">Reparaciones</a></li></ul>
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

  it('al iniciar pone aria-expanded="false" y oculta el submenú', () => {
    const { boton, sub } = montar()
    expect(boton.getAttribute('aria-expanded')).toBe('false')
    expect(sub.hidden).toBe(true)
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

describe('initMenu: botón «Menú» en móvil', () => {
  function montarMovil() {
    document.body.innerHTML = `
      <header data-menu>
        <button type="button" data-menu-toggle aria-expanded="false" aria-controls="menu-principal">Menú</button>
        <nav id="menu-principal"><a href="/nosotros">Nosotros</a></nav>
      </header>`
    const root = document.querySelector('[data-menu]') as HTMLElement
    initMenu(root)
    return { root, toggle: root.querySelector('[data-menu-toggle]') as HTMLButtonElement }
  }

  it('al iniciar marca la cabecera como cerrada', () => {
    const { root, toggle } = montarMovil()
    expect(root.dataset.estado).toBe('cerrado')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })

  it('abre con clic y Escape cierra devolviendo el foco al botón', () => {
    const { root, toggle } = montarMovil()
    toggle.click()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(root.dataset.estado).toBe('abierto')
    const enlace = root.querySelector('nav a') as HTMLAnchorElement
    enlace.focus()
    tecla(enlace, 'Escape')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(root.dataset.estado).toBe('cerrado')
    expect(document.activeElement).toBe(toggle)
  })

  it('al tabular fuera de la cabecera se cierra (va superpuesto y taparía lo enfocado)', () => {
    const { root, toggle } = montarMovil()
    toggle.click()
    const fuera = document.createElement('button')
    document.body.append(fuera)
    const enlace = root.querySelector('nav a') as HTMLAnchorElement
    enlace.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: toggle }))
    expect(root.dataset.estado).toBe('abierto')
    enlace.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: fuera }))
    expect(root.dataset.estado).toBe('cerrado')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })
})
