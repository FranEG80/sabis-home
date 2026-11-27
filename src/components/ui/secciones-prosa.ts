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

const unir = (entrada: string, secciones: SeccionProsa[]) =>
  [entrada, ...secciones.map((s) => `<h2${s.id ? ` id="${s.id}"` : ''}>${s.titulo}</h2>\n${s.cuerpo}`)].filter(Boolean).join('\n')

/**
 * Saca del texto largo la sección cuyo título encaja con `patron`, para mostrarla junto a la sección de la
 * plantilla que cuenta lo mismo. Devuelve el resto del HTML y la sección (si la hay).
 */
export const apartarSeccion = (html: string, patron: RegExp): { html: string; seccion?: SeccionProsa } => {
  const { entrada, secciones } = seccionesProsa(html)
  const i = secciones.findIndex((s) => patron.test(s.titulo.replace(/<[^>]+>/g, '')))
  if (i === -1) return { html }
  const seccion = secciones[i]
  return { html: unir(entrada, secciones.filter((_, j) => j !== i)), seccion }
}

/** Frases del HTML de dentro de un párrafo, sin cortar dentro de etiquetas ni de enlaces. */
const frases = (interior: string): string[] => {
  const out: string[] = []
  let inicio = 0
  let enEtiqueta = false
  let enlaces = 0
  for (let i = 0; i < interior.length; i++) {
    const c = interior[i]
    if (c === '<') {
      enEtiqueta = true
      if (interior.startsWith('<a', i) && /[\s>]/.test(interior[i + 2] ?? '')) enlaces++
      if (interior.startsWith('</a>', i)) enlaces--
    } else if (c === '>') enEtiqueta = false
    else if (!enEtiqueta && enlaces === 0 && /[.!?]/.test(c) && /\s/.test(interior[i + 1] ?? '')) {
      const siguiente = interior.slice(i + 1).trimStart()
      if (/^[A-ZÁÉÍÓÚÑ¿¡]/.test(siguiente)) {
        out.push(interior.slice(inicio, i + 1).trim())
        inicio = i + 1
      }
    }
  }
  const ultima = interior.slice(inicio).trim()
  if (ultima) out.push(ultima)
  return out
}

const contarPalabras = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter((p) => /\p{L}/u.test(p)).length

/**
 * Deja a la vista solo las primeras frases del primer párrafo de la entrada (hasta `maxPalabras`, al menos una)
 * y devuelve el resto de la entrada aparte, para moverlo al primer «Saber más».
 */
export const recortarEntrada = (entrada: string, maxPalabras: number): { visible: string; resto: string } => {
  const m = entrada.match(/^<p>([\s\S]*?)<\/p>([\s\S]*)$/)
  if (!m) return { visible: entrada, resto: '' }
  const todas = frases(m[1])
  const elegidas: string[] = []
  for (const f of todas) {
    if (elegidas.length > 0 && contarPalabras([...elegidas, f].join(' ')) > maxPalabras) break
    elegidas.push(f)
  }
  const sobrantes = todas.slice(elegidas.length)
  const resto = [sobrantes.length ? `<p>${sobrantes.join(' ')}</p>` : '', m[2].trim()].filter(Boolean).join('\n')
  return { visible: `<p>${elegidas.join(' ')}</p>`, resto }
}
