// Revisión del HTML construido en dist/. Se ejecuta tras `astro build` (web completa).
// Falla (exit 1) si alguna página incumple las reglas de SEO, accesibilidad o contenido.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { buscarProhibidos } from '../src/shared/domain/contenido-prohibido.ts'

const SITE = 'https://sabishome.es'
const dist = join(process.cwd(), 'dist')
/** Únicas páginas donde se admite un enlace mailto: (la LSSI exige mostrar un correo). */
const MAILTO_PERMITIDO = new Set(['/aviso-legal', '/politica-de-privacidad'])
const PAGINA_404 = '/404'

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html no existe: ejecuta `astro build` antes.')
  process.exit(1)
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )

/** Formato `file`: `dist/x.html` → `/x`; `dist/a/b.html` → `/a/b`; `dist/index.html` → `/`. */
const rutaDe = (file) => {
  const rel = relative(dist, file).split('\\').join('/')
  if (rel === 'index.html') return '/'
  return '/' + rel.replace(/\.html$/, '')
}

const decodificar = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')

const atributo = (tag, nombre) => {
  const m = tag.match(new RegExp(`\\s${nombre}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))
  if (m) return decodificar(m[2] ?? m[3] ?? m[4] ?? '')
  // Atributo booleano sin valor (`<img alt>` equivale a `alt=""`).
  return new RegExp(`\\s${nombre}(?=[\\s/>])`, 'i').test(tag) ? '' : undefined
}

/** Texto que lee una persona o un buscador: cuerpo sin código, atributos legibles y JSON-LD. */
const textoLegible = (html) => {
  const jsonLd = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1])
  const atributos = [...html.matchAll(/\s(?:alt|title|aria-label|content|placeholder)="([^"]*)"/gi)].map((m) => m[1])
  const cuerpo = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
  return decodificar([cuerpo, ...atributos, ...jsonLd].join('\n'))
}

/** Resuelve un enlace interno a un fichero de dist/, o devuelve null si no existe. */
const existeEnDist = (ruta) => {
  const limpia = decodeURI(ruta.split('#')[0].split('?')[0])
  if (limpia === '' || limpia === '/') return existsSync(join(dist, 'index.html'))
  const destino = join(dist, limpia)
  // Fichero estático (`/favicon.svg`) o página en formato `file` (`/x` → `dist/x.html`).
  if (existsSync(destino) && statSync(destino).isFile()) return true
  return !limpia.endsWith('/') && existsSync(`${destino}.html`)
}

const errores = []
const titulos = new Map()
const descripciones = new Map()
const canonicas = new Map()

const paginas = walk(dist).filter((f) => f.endsWith('.html'))

for (const file of paginas) {
  const ruta = rutaDe(file)
  const html = readFileSync(file, 'utf8')
  const fallo = (msg) => errores.push(`${ruta}: ${msg}`)

  if (!/<html[^>]*\slang="es"/i.test(html)) fallo('falta <html lang="es">')

  const h1 = html.match(/<h1[\s>]/gi)?.length ?? 0
  if (h1 !== 1) fallo(`tiene ${h1} <h1> (debe haber exactamente 1)`)

  const titulo = decodificar(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim()
  if (!titulo) fallo('<title> vacío o ausente')
  else titulos.set(titulo, [...(titulos.get(titulo) ?? []), ruta])

  const metaDesc = [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]).find((t) => atributo(t, 'name') === 'description')
  const descripcion = metaDesc ? (atributo(metaDesc, 'content') ?? '').trim() : ''
  if (!descripcion) fallo('meta description vacía o ausente')
  else descripciones.set(descripcion, [...(descripciones.get(descripcion) ?? []), ruta])

  const canonTags = [...html.matchAll(/<link\s[^>]*>/gi)].map((m) => m[0]).filter((t) => atributo(t, 'rel') === 'canonical')
  if (canonTags.length !== 1) fallo(`tiene ${canonTags.length} <link rel="canonical"> (debe haber 1)`)
  else {
    const canonica = atributo(canonTags[0], 'href') ?? ''
    if (!canonica.startsWith(`${SITE}/`) || (canonica !== `${SITE}/` && canonica.endsWith('/'))) fallo(`canónica no absoluta o con barra final: ${canonica}`)
    // La 404 no es una URL publicable: su canónica no tiene que existir ni ser única.
    else if (ruta !== PAGINA_404) {
      canonicas.set(canonica, [...(canonicas.get(canonica) ?? []), ruta])
      if (!existeEnDist(canonica.slice(SITE.length))) fallo(`la canónica no corresponde a ninguna página: ${canonica}`)
    }
  }

  const ogImagen = [...html.matchAll(/<meta\s[^>]*>/gi)].map((m) => m[0]).find((t) => atributo(t, 'property') === 'og:image')
  const imagen = ogImagen ? (atributo(ogImagen, 'content') ?? '') : ''
  if (!imagen.startsWith(`${SITE}/`)) fallo(`og:image ausente o no absoluta: «${imagen}»`)
  else if (!existeEnDist(imagen.slice(SITE.length))) fallo(`og:image no existe en dist: ${imagen}`)

  for (const [img] of html.matchAll(/<img\s[^>]*>/gi)) {
    if (atributo(img, 'alt') === undefined) fallo(`<img> sin atributo alt: ${atributo(img, 'src')}`)
  }

  for (const termino of buscarProhibidos(textoLegible(html))) fallo(`contiene un término prohibido: ${termino}`)

  for (const [tag] of html.matchAll(/<(?:a|link|img|script|source)\s[^>]*>/gi)) {
    if (tag.startsWith('<link') && atributo(tag, 'rel') === 'canonical') continue // revisada arriba
    for (const attr of ['href', 'src']) {
      const valor = atributo(tag, attr)
      if (valor === undefined) continue
      if (/^tel:/i.test(valor)) fallo(`enlace tel: no permitido (${valor})`)
      if (/^mailto:/i.test(valor) && !MAILTO_PERMITIDO.has(ruta)) fallo(`enlace mailto: fuera de las páginas legales (${valor})`)
      const interno = valor.startsWith(`${SITE}/`) ? valor.slice(SITE.length) : valor.startsWith('/') && !valor.startsWith('//') ? valor : null
      if (interno === null) continue
      if (!existeEnDist(interno)) fallo(`enlace interno roto: ${valor}`)
      const camino = interno.split(/[?#]/)[0]
      if (tag.startsWith('<a') && camino !== '/' && camino.endsWith('/')) fallo(`enlace interno con barra final: ${valor}`)
    }
  }
}

// Ficheros de texto publicados que no son HTML: también sin términos prohibidos ni direcciones.
const textos = walk(dist).filter((f) => /^(llms\.txt|robots\.txt|sitemap[^/]*\.xml)$/.test(relative(dist, f)))
for (const nombre of ['llms.txt', 'robots.txt']) {
  if (!existsSync(join(dist, nombre))) errores.push(`falta dist/${nombre}`)
}
if (!textos.some((f) => /^sitemap[^/]*\.xml$/.test(relative(dist, f)))) errores.push('falta dist/sitemap*.xml')
for (const file of textos) {
  const texto = readFileSync(file, 'utf8')
  for (const [url] of texto.matchAll(new RegExp(`${SITE}/[^\\s<>)"']*/(?=[\\s<>)"']|$)`, 'g'))) {
    errores.push(`${relative(dist, file)}: URL con barra final: ${url}`)
  }
  for (const termino of buscarProhibidos(texto)) {
    errores.push(`${relative(dist, file)}: contiene un término prohibido: ${termino}`)
  }
}

const duplicados = (mapa, que) => {
  for (const [valor, rutas] of mapa) if (rutas.length > 1) errores.push(`${que} repetido en ${rutas.join(', ')}: «${valor}»`)
}
duplicados(titulos, '<title>')
duplicados(descripciones, 'meta description')
duplicados(canonicas, 'canónica')

if (errores.length > 0) {
  console.error(`check-dist: ${errores.length} problema(s)\n` + errores.join('\n'))
  process.exit(1)
}
console.log(`check-dist: ${paginas.length} páginas HTML y ${textos.length} ficheros de texto revisados, sin problemas.`)
