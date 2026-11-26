import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { zonaSchema } from '@/features/zonas/application/schemas/zona-schema'

export const zonas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/zonas' }),
  schema: zonaSchema,
})
