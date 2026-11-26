/**
 * Términos que no pueden aparecer en ningún texto publicado de la web.
 * Lo usan el test de contenido (`src/contenido-prohibido.test.ts`) y el
 * revisor del build (`scripts/check-dist.mjs`). TypeScript puro y sin
 * imports para que Node pueda cargarlo directamente desde el script.
 */

/** Minúsculas y sin tildes, para comparar sin distinguir mayúsculas ni acentos. */
export const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

type Termino = { readonly nombre: string; readonly patron: RegExp }

// Los patrones trabajan sobre texto normalizado. `\b` evita falsos positivos
// («podemos», «atendemos» no son «demo»).
export const TERMINOS_PROHIBIDOS: readonly Termino[] = [
  { nombre: '24 h / 24h / 24 horas', patron: /\b24\s?h(oras)?\b/ },
  { nombre: 'urgencia(s)', patron: /\burgencias?\b/ },
  { nombre: 'mapfre', patron: /\bmapfre\b/ },
  { nombre: 'aseguradora(s)', patron: /\baseguradoras?\b/ },
  { nombre: 'siniestro(s)', patron: /\bsiniestros?\b/ },
  { nombre: 'demo', patron: /\bdemo\b/ },
  { nombre: 'lorem', patron: /\blorem\b/ },
  { nombre: 'pendiente', patron: /\bpendientes?\b/ },
  { nombre: 'llamar / llámanos', patron: /\bllam(ar|anos)\b/ },
  { nombre: 'dirección de calle (C. Ancha)', patron: /\b(c|calle)\/?\.?\s+ancha\b/ },
  { nombre: 'dirección (Costa del Sol)', patron: /\bcosta del sol\b/ },
  { nombre: 'streetAddress', patron: /\bstreetaddress\b/ },
]

/** Marcador de texto sin redactar: `[…]`, `[...]` o `[EN MAYÚSCULAS]`. Se busca sobre el texto original. */
const MARCADOR = /\[(?:…|\.\.\.|[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ _]{2,})\]/

/** Devuelve los nombres de los términos prohibidos que aparecen en el texto. */
export function buscarProhibidos(texto: string): string[] {
  const normal = normalizar(texto)
  const encontrados = TERMINOS_PROHIBIDOS.filter((t) => t.patron.test(normal)).map((t) => t.nombre)
  if (MARCADOR.test(texto)) encontrados.push('marcador […]')
  return encontrados
}
