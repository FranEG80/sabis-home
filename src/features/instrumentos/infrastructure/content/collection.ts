import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { instrumentoSchema } from '@/features/instrumentos/application/schemas/instrumento-schema'

export const instrumentos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/instrumentos' }),
  schema: instrumentoSchema,
})
