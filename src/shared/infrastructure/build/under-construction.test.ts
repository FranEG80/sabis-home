import { describe, expect, it } from 'vitest'
import { filesToRemove } from '@/shared/infrastructure/build/under-construction'

describe('filesToRemove', () => {
  const built = [
    'index.html', '404.html', 'robots.txt', 'favicon.svg', 'brand/logo.png',
    '_astro/index.abc.css', '_astro/fonts/archivo.woff2',
    'fontanero-motril.html', 'servicios/localizacion-de-fugas.html', 'servicios.html', 'sitemap.xml', 'llms.txt',
  ]
  it('conserva solo portada, 404, robots y recursos estáticos', () => {
    expect(filesToRemove(built)).toEqual([
      'fontanero-motril.html', 'servicios/localizacion-de-fugas.html', 'servicios.html', 'sitemap.xml', 'llms.txt',
    ])
  })
})
