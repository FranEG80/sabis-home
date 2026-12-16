import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Móvil más corto (decisión del cliente, tarea 18): tarjetas de instrumentos en fila compacta, síntomas en dos
 * columnas sin baldosas de relleno y pie con Servicios y Zonas plegables. Escritorio sin cambios.
 * Se comprueba sobre `dist/` (lo construye `pnpm verify` antes de los tests).
 */
const dist = join(process.cwd(), 'dist')
const hayDist = existsSync(join(dist, 'index.html'))
const html = (archivo: string) => readFileSync(join(dist, archivo), 'utf8')
const texto = (h: string) =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

describe.skipIf(!hayDist)('móvil compacto (dist/)', () => {
  it('pie: Servicios y Zonas como desplegables cerrados en móvil y como listas abiertas en escritorio', () => {
    const pie = html('fontanero-motril.html').match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? ''
    const desplegables = [...pie.matchAll(/<details[^>]*>([\s\S]*?)<\/details>/g)]
    expect(desplegables).toHaveLength(2)
    for (const [d] of desplegables) expect(d).not.toMatch(/<details[^>]*\sopen/)
    expect(desplegables.map(([, dentro]) => texto(dentro.match(/<summary[\s\S]*?<\/summary>/)?.[0] ?? ''))).toEqual(['Servicios', 'Zonas'])
    expect(desplegables[0][1]).toContain('href="/servicios/localizacion-de-fugas"')
    expect(desplegables[1][1]).toContain('href="/fontanero-motril"')
    // Las navegaciones plegables solo existen por debajo de `ancho`; las de escritorio, por encima.
    expect(pie.match(/<nav aria-label="(Servicios|Zonas)" class="[^"]*\bancho:hidden\b/g)).toHaveLength(2)
    expect(pie.match(/<nav aria-label="(Servicios|Zonas)" class="[^"]*\bhidden\b[^"]*\bancho:grid\b/g)).toHaveLength(2)
    // Contacto y la franja legal siguen fuera de cualquier desplegable.
    expect(pie).toContain('aria-label="Legal"')
    expect(desplegables.map(([d]) => d).join('')).not.toContain('Ver en Google')
    // Los id de subtítulo («Otras zonas») no se repiten aunque la lista salga dos veces.
    const ids = [...pie.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('síntomas: dos columnas en móvil y las baldosas de relleno solo en escritorio', () => {
    for (const archivo of ['index.html', 'fontanero-motril.html', 'fontanero-la-herradura.html']) {
      const seccion = html(archivo).match(/<section aria-labelledby="sintomas(?:-titulo)?"[\s\S]*?<\/section>/)?.[0] ?? ''
      expect(seccion, archivo).toMatch(/<ul class="grid grid-cols-2 /)
      const baldosas = [...seccion.matchAll(/<li aria-hidden="true" class="([^"]*)"/g)].map(([, c]) => c)
      expect(baldosas.length, archivo).toBeGreaterThan(0)
      for (const c of baldosas) expect(c, archivo).toMatch(/\bhidden\b[\s\S]*\bancho:block\b/)
    }
  })

  it('tarjetas de instrumentos: fila compacta enlazada entera en móvil, foto a sangre desde `ancho`', () => {
    for (const archivo of ['fontanero-motril.html', 'servicios/localizacion-de-fugas.html', 'instrumentos/geofono.html']) {
      const h = html(archivo)
      const id = archivo.startsWith('instrumentos/') ? 'otros-titulo' : 'como-titulo'
      const seccion = h.slice(h.indexOf(`id="${id}"`)).match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? ''
      const tarjetas = [...seccion.matchAll(/<li class="([^"]*)"[^>]*>([\s\S]*?)<\/li>/g)].filter(([, , d]) => d.includes('<a '))
      expect(tarjetas.length, archivo).toBeGreaterThan(1)
      let sinFoto = 0
      for (const [, clase, dentro] of tarjetas) {
        if (dentro.includes('ancho:hidden">')) sinFoto++
        expect(clase, archivo).toMatch(/\brelative\b/)
        expect(clase, archivo).toMatch(/\bancho:min-h-\[380px\]/)
        expect(dentro, archivo).toMatch(/max-ancho:after:inset-0/)
        // La acción no se pierde: en móvil queda para lectores de pantalla.
        expect(dentro, archivo).toMatch(/max-ancho:sr-only[^>]*>Cómo funciona →/)
        // Misma columna de 104 px en móvil: la foto recortada o, sin foto, una baldosa decorativa en su hueco.
        expect(clase, archivo).toMatch(/\bpl-\[104px\][\s\S]*\bancho:pl-0\b/)
        const hueco = dentro.match(/<div aria-hidden="true" class="absolute inset-y-0 left-0 w-\[104px\] ancho:hidden">/)
        const img = dentro.match(/<img[^>]*>/)?.[0] ?? ''
        if (!hueco) {
          expect(img, archivo).toMatch(/\salt="[^"]+"/)
          expect(img, archivo).toMatch(/w-\[104px\][^"]*ancho:w-full/)
        }
      }
      if (archivo === 'fontanero-motril.html') expect(sinFoto, 'Motril: todos los instrumentos con foto').toBe(0)
    }
  })
})
