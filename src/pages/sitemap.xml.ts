import type { APIRoute } from 'astro';
import { site } from '../data/site';

const publicPaths = [
  '/',
  '/servicios/',
  '/zonas-de-servicio/',
  '/siniestros-de-agua/',
  '/sobre-nosotros/',
  '/contacto/',
  '/aviso-legal/',
  '/politica-de-privacidad/',
  '/politica-de-cookies/',
];

export const GET: APIRoute = () => {
  const entries = site.launchReady
    ? publicPaths
        .map((path) => '  <url><loc>' + site.url + path + '</loc></url>')
        .join('\n')
    : '';
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries +
    (entries ? '\n' : '') +
    '</urlset>\n';

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
