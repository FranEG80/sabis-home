/**
 * Menú de la cabecera: desplegables (botones `[data-desplegable]` con
 * `aria-controls`) y, en móvil, el botón «Menú» (`[data-menu-toggle]`).
 * Marca la cabecera con `data-estado` («cerrado» | «abierto»): sin JS no hay
 * atributo y el CSS deja la navegación visible y los submenús alcanzables.
 */
export function initMenu(root: HTMLElement): void {
  const botones = [...root.querySelectorAll<HTMLButtonElement>('button[data-desplegable]')]
  const toggle = root.querySelector<HTMLButtonElement>('button[data-menu-toggle]')

  const panel = (boton: HTMLButtonElement) =>
    root.ownerDocument.getElementById(boton.getAttribute('aria-controls') ?? '')

  const estaAbierto = (boton: HTMLButtonElement) => boton.getAttribute('aria-expanded') === 'true'

  const fijar = (boton: HTMLButtonElement, abierto: boolean) => {
    boton.setAttribute('aria-expanded', String(abierto))
    const sub = panel(boton)
    if (sub) sub.hidden = !abierto
  }

  const cerrarTodos = (salvo?: HTMLButtonElement) => {
    for (const b of botones) if (b !== salvo && estaAbierto(b)) fijar(b, false)
  }

  const alternar = (boton: HTMLButtonElement) => {
    const abrir = !estaAbierto(boton)
    cerrarTodos(boton)
    fijar(boton, abrir)
  }

  const fijarMenu = (abierto: boolean) => {
    if (!toggle) return
    toggle.setAttribute('aria-expanded', String(abierto))
    root.dataset.estado = abierto ? 'abierto' : 'cerrado'
  }

  fijarMenu(false)

  for (const boton of botones) {
    fijar(boton, false)
    // Enter y Espacio se gestionan en keydown; cancelar keydown (y keyup de
    // Espacio) evita el clic sintético del navegador, que volvería a alternar.
    boton.addEventListener('click', () => alternar(boton))
    boton.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      alternar(boton)
    })
    boton.addEventListener('keyup', (e) => {
      if (e.key === ' ') e.preventDefault()
    })

    // Al tabular fuera del ítem, el submenú se cierra.
    const item = boton.parentElement
    item?.addEventListener('focusout', (e) => {
      const destino = (e as FocusEvent).relatedTarget as Node | null
      if (destino && !item.contains(destino)) fijar(boton, false)
    })
  }

  toggle?.addEventListener('click', () => {
    const abrir = toggle.getAttribute('aria-expanded') !== 'true'
    if (!abrir) cerrarTodos()
    fijarMenu(abrir)
  })

  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    const abierto = botones.find(estaAbierto)
    if (abierto) {
      fijar(abierto, false)
      abierto.focus()
      return
    }
    if (toggle && toggle.getAttribute('aria-expanded') === 'true') {
      fijarMenu(false)
      toggle.focus()
    }
  })

  // En móvil el menú va superpuesto: al tabular fuera se cierra para no tapar lo enfocado.
  root.addEventListener('focusout', (e) => {
    const destino = e.relatedTarget as Node | null
    if (destino && !root.contains(destino)) fijarMenu(false)
  })

  root.ownerDocument.addEventListener('click', (e) => {
    if (root.contains(e.target as Node)) return
    cerrarTodos()
    fijarMenu(false)
  })
}
