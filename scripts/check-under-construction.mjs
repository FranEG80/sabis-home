import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { buscarProhibidos } from '../src/shared/domain/contenido-prohibido.ts'

const dist = join(process.cwd(), 'dist')
const errors = []

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  )
}

if (!existsSync(dist)) {
  console.error('dist/ no existe: ejecuta el build antes.')
  process.exit(1)
}

for (const file of walk(dist)) {
  const rel = relative(dist, file).split('\\').join('/')
  if (rel.endsWith('.html') && rel !== 'index.html' && rel !== '404.html') {
    errors.push(`HTML inesperado: ${rel}`)
  }
  if (rel === 'sitemap.xml' || rel === 'llms.txt') errors.push(`Fichero inesperado: ${rel}`)
}

const robots = join(dist, 'robots.txt')
if (!existsSync(robots) || !readFileSync(robots, 'utf8').includes('Disallow: /')) {
  errors.push('robots.txt ausente o sin "Disallow: /"')
}

const index = join(dist, 'index.html')
if (!existsSync(index)) errors.push('index.html ausente')
else for (const termino of buscarProhibidos(readFileSync(index, 'utf8'))) errors.push(`index.html contiene un término prohibido: ${termino}`)
if (existsSync(robots)) for (const termino of buscarProhibidos(readFileSync(robots, 'utf8'))) errors.push(`robots.txt contiene un término prohibido: ${termino}`)

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('Modo en construcción: OK')
