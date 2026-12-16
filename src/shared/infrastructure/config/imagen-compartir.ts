import { IMAGEN_COMPARTIR } from './imagen-compartir.constants'

/**
 * URL absoluta de la imagen para compartir. WhatsApp la descarga al pegar el enlace, así que tiene que existir ya:
 * se sirve desde el dominio de producción que indica Vercel (`*.vercel.app` hasta conectar el propio).
 */
export const urlImagenCompartir = (sitio: string | URL, dominioPublicado?: string): string =>
  new URL(IMAGEN_COMPARTIR.ruta, dominioPublicado ? `https://${dominioPublicado}` : sitio).href
