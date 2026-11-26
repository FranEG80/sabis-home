import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () => {
  const lines = ['User-agent: *', 'Allow: /'];

  if (site.launchReady) {
    lines.push('Sitemap: ' + site.url + '/sitemap.xml');
  }

  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
