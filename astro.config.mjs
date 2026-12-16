// @ts-check
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, envField, fontProviders } from 'astro/config'
import { loadEnv } from 'vite'
import { underConstructionIntegration } from './src/shared/infrastructure/build/under-construction-integration.ts'

const underConstruction =
  loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '').UNDER_CONSTRUCTION === 'true'

// https://astro.build/config
export default defineConfig({
  site: 'https://sabis.pro',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Precarga al pasar el ratón, enfocar o tocar un enlace interno: la transición entre páginas no espera a la red.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [underConstructionIntegration(underConstruction)],
  vite: {
    plugins: [tailwindcss()],
  },
  env: {
    schema: {
      UNDER_CONSTRUCTION: envField.boolean({ context: 'server', access: 'public', default: false }),
    },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Archivo',
      cssVariable: '--font-archivo',
      weights: ['500 900'],
      styles: ['normal'],
      subsets: ['latin'],
      options: { experimental: { variableAxis: { wdth: [['62', '125']] } } },
    },
    {
      provider: fontProviders.google(),
      name: 'Figtree',
      cssVariable: '--font-figtree',
      weights: [400, 500, 600, 800],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],
})
