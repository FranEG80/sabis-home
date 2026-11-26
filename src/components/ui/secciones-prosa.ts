/** Una sección H2 del texto largo: título (HTML de dentro del H2), id del H2 y lo que va hasta el siguiente H2. */
export type SeccionProsa = { titulo: string; id?: string; cuerpo: string }

/** Parte el HTML renderizado de Markdown por sus H2: entrada (lo de antes del primer H2) y secciones. */
export const seccionesProsa = (html: string): { entrada: string; secciones: SeccionProsa[] } => {
  const trozos = html.trim().split(/(?=<h2[\s>])/)
  const [entrada, ...resto] = /^<h2[\s>]/.test(trozos[0] ?? '') ? ['', ...trozos] : trozos
  const secciones = resto.map((trozo) => {
    const m = trozo.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>([\s\S]*)$/)
    if (!m) throw new Error(`H2 sin cerrar en el texto largo: ${trozo.slice(0, 60)}`)
    const id = m[1].match(/\sid="([^"]*)"/)?.[1]
    return { titulo: m[2].trim(), id, cuerpo: m[3].trim() }
  })
  return { entrada: entrada.trim(), secciones }
}
