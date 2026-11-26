import type { InstrumentoResumenDTO } from '@/features/instrumentos/application/dto/instrumento-dto.type'
import type { ServicioResumenDTO } from '@/features/servicios/application/dto/servicio-dto.type'
import type { ZonaResumenDTO } from '@/features/zonas/application/dto/zona-dto.type'

/** Rutas públicas indexables (sin barra final salvo la portada, sin la 404), en orden de navegación. */
export const rutasPublicas = (
  zonas: ZonaResumenDTO[],
  servicios: ServicioResumenDTO[],
  instrumentos: InstrumentoResumenDTO[],
): string[] => [
  '/',
  '/nosotros',
  '/comunidades-y-empresas',
  '/contacto',
  '/aviso-legal',
  '/politica-de-privacidad',
  '/politica-de-cookies',
  '/zonas',
  ...zonas.map((z) => z.href),
  '/servicios',
  ...servicios.map((s) => s.href),
  '/instrumentos',
  ...instrumentos.map((i) => i.href),
]
