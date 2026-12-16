import type { APIRoute } from 'astro'
import { getInstrumentosModule } from '@/features/instrumentos/infrastructure/di/instrumentos-container'
import { getServiciosModule } from '@/features/servicios/infrastructure/di/servicios-container'
import { getZonasModule } from '@/features/zonas/infrastructure/di/zonas-container'
import { rutasPublicas } from '@/shared/infrastructure/seo/rutas'

export const GET: APIRoute = async ({ site }) => {
  const origen = site?.origin ?? 'https://sabishome.es'
  const [zonas, servicios, instrumentos] = await Promise.all([
    getZonasModule().queries.listar(),
    getServiciosModule().queries.listar(),
    getInstrumentosModule().queries.listar(),
  ])
  const urls = rutasPublicas(zonas, servicios, instrumentos)
    .map((r) => `  <url><loc>${origen}${r}</loc></url>`)
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
