/**
 * Transición entre páginas de una foto o un nombre que está en las dos (tarjeta o enlace, y portada de su página).
 * Cada pieza lleva `data-transicion` con la ruta a la que pertenece. Al salir se marca con `data-en-transicion`
 * una sola: la pulsada; si no, la de la página de destino que se vea; y si no hay, la portada de la página actual
 * (al volver atrás). Así no se cruzan dos. El movimiento está en global.css; sin soporte, se navega sin más.
 */
const ATRIBUTO = 'data-en-transicion'

type Navegacion = { actual: string; destino: string; altoVentana: number; pulsada?: Element | null }

export function marcarPieza(documento: Document, { actual, destino, altoVentana, pulsada }: Navegacion): void {
  const piezas = [...documento.querySelectorAll<HTMLElement>('[data-transicion]')]
  const de = (ruta: string) => piezas.filter((p) => p.dataset.transicion === ruta && seVe(p, altoVentana))
  const candidatas = de(destino)
  const elegida = candidatas.find((p) => p === pulsada) ?? candidatas[0] ?? de(actual)[0]
  for (const pieza of piezas) pieza.toggleAttribute(ATRIBUTO, pieza === elegida)
}

/** Una pieza fuera de la ventana cruzaría toda la pantalla: esa no se anima. */
const seVe = (pieza: HTMLElement, altoVentana: number) => {
  const { top, bottom } = pieza.getBoundingClientRect()
  return bottom > 0 && top < altoVentana
}

export function initTransicionFoto(ventana: Window): void {
  let pulsada: Element | null = null
  ventana.document.addEventListener('click', (e) => {
    pulsada = (e.target as Element).closest('[data-transicion]')
  })
  ventana.addEventListener('pageswap', (e) => {
    const url = e.viewTransition && e.activation?.entry?.url
    if (!url) return
    const { pathname: actual } = ventana.location
    marcarPieza(ventana.document, { actual, destino: new URL(url).pathname, altoVentana: ventana.innerHeight, pulsada })
    pulsada = null
  })
}
