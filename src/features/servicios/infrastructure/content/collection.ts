import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { servicioSchema } from '@/features/servicios/application/schemas/servicio-schema'

export const servicios = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/servicios' }),
  schema: servicioSchema,
})
