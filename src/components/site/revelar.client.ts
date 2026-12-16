/**
 * Entrada de títulos, tarjetas y baldosas la primera vez que se ven al bajar. Solo se oculta lo que aún está por
 * debajo de la ventana, y lo oculta este script: sin JS, o si falla, el contenido se ve siempre. Lo que entra a la
 * vez va escalonado con `--orden`. El movimiento de cada tipo (`data-entra`) está en global.css.
 */
const AUTOMATICAS: [tipo: string, selector: string][] = [
  ['titulo', 'main h2'],
  ['', 'main section > :is(ul, ol) > li:not([aria-hidden], :has([data-entra])), main section > details'],
]
/** El texto largo se lee quieto. */
const TEXTO_LARGO = '.prosa, .saber-mas'
const ORDEN_MAXIMO = 12
const OPCIONES = { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }

/** Al acabar se quita la marca: si no, la pieza repetiría su entrada cada vez que el ancho la oculte y la muestre. */
const alTerminar = (el: HTMLElement, hacer: () => void) => {
  const entradas = el.getAnimations?.({ subtree: true }).filter((a) => a.timeline === el.ownerDocument.timeline) ?? []
  if (entradas.length > 0) void Promise.allSettled(entradas.map((a) => a.finished)).then(hacer)
}

export function initRevelar(ventana: Window & typeof globalThis): void {
  if (!('IntersectionObserver' in ventana)) return
  const { document } = ventana
  for (const [tipo, selector] of AUTOMATICAS) {
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      if (!el.closest(TEXTO_LARGO)) el.dataset.entra ??= tipo
    }
  }

  const observador = new ventana.IntersectionObserver((entradas) => {
    let orden = 0
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue
      const el = target as HTMLElement
      if (!el.style.getPropertyValue('--orden')) el.style.setProperty('--orden', String(Math.min(orden++, ORDEN_MAXIMO)))
      el.dataset.revelar = 'visto'
      observador.unobserve(el)
      alTerminar(el, () => delete el.dataset.revelar)
    }
  }, OPCIONES)

  const pendientes = [...document.querySelectorAll<HTMLElement>('[data-entra]')].filter(
    (el) => el.getBoundingClientRect().top >= ventana.innerHeight,
  )
  for (const el of pendientes) {
    el.dataset.revelar = 'pendiente'
    observador.observe(el)
  }
}
