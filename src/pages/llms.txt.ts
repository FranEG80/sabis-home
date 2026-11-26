import type { APIRoute } from 'astro'
import { getInstrumentosModule } from '@/features/instrumentos/infrastructure/di/instrumentos-container'
import { getServiciosModule } from '@/features/servicios/infrastructure/di/servicios-container'
import { getZonasModule } from '@/features/zonas/infrastructure/di/zonas-container'
import { business } from '@/shared/infrastructure/config/business'
import { buildLlmsTxt } from '@/shared/infrastructure/seo/llms'

export const GET: APIRoute = async ({ site }) => {
  const origen = site?.origin ?? 'https://sabis.pro'
  const [zonas, servicios, instrumentos] = await Promise.all([
    getZonasModule().queries.listar(),
    getServiciosModule().queries.listar(),
    getInstrumentosModule().queries.listar(),
  ])
  const txt = buildLlmsTxt(business, [
    {
      titulo: 'Zonas',
      enlaces: zonas.map((z) => ({
        nombre: z.nombre,
        url: origen + z.href,
        descripcion: `Fontanero y localización de fugas en ${z.locativo}${z.nombre === z.comarca ? '' : ` (${z.comarca})`}.`,
      })),
    },
    {
      titulo: 'Servicios',
      enlaces: servicios.map((s) => ({ nombre: s.nombre, url: origen + s.href, descripcion: s.entradilla })),
    },
    {
      titulo: 'Cómo localizamos',
      enlaces: instrumentos.map((i) => ({ nombre: i.nombre, url: origen + i.href, descripcion: i.lema })),
    },
    {
      titulo: 'Empresa',
      enlaces: [
        { nombre: 'Nosotros', url: `${origen}/nosotros/`, descripcion: 'Quiénes somos y cómo trabajamos.' },
        { nombre: 'Comunidades y empresas', url: `${origen}/comunidades-y-empresas/`, descripcion: 'Atención a comunidades de vecinos y empresas.' },
        { nombre: 'Contacto', url: `${origen}/contacto/`, descripcion: 'Escríbenos por WhatsApp.' },
      ],
    },
  ])
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
