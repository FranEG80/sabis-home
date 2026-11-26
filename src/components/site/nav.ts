import type { NavEnlace, NavItem, SegmentoNav } from '@/components/site/nav.type'
import { NOMBRE_ZONA, ZONAS_OTRAS, ZONAS_PRINCIPALES, hrefZona } from '@/shared/domain/catalogo.constants'

export const GRUPO_OTRAS_ZONAS = 'Otras zonas'

export const NAV: NavItem[] = [
  {
    label: 'Servicios',
    href: '/servicios/',
    hijos: [
      { label: 'Todos los servicios', href: '/servicios/' },
      { label: 'Localización de fugas', href: '/servicios/localizacion-de-fugas/' },
      { label: 'Reparaciones', href: '/servicios/reparaciones/' },
      { label: 'Mantenimiento', href: '/servicios/mantenimiento/' },
      { label: 'Instalaciones de fontanería', href: '/servicios/instalaciones-de-fontaneria/' },
      { label: 'Otros servicios', href: '/servicios/otros-servicios/' },
    ],
  },
  {
    label: 'Zonas',
    href: '/zonas/',
    hijos: [
      ...ZONAS_PRINCIPALES.map((slug) => ({ label: NOMBRE_ZONA[slug], href: hrefZona(slug) })),
      ...ZONAS_OTRAS.map((slug) => ({ label: NOMBRE_ZONA[slug], href: hrefZona(slug), grupo: GRUPO_OTRAS_ZONAS })),
      { label: 'Todas las zonas', href: '/zonas/' },
    ],
  },
  {
    label: 'Cómo localizamos',
    href: '/instrumentos/',
    hijos: [
      { label: 'Todos los instrumentos', href: '/instrumentos/' },
      { label: 'Gas trazador', href: '/instrumentos/gas-trazador/' },
      { label: 'Geófono', href: '/instrumentos/geofono/' },
      { label: 'Termografía', href: '/instrumentos/termografia/' },
      { label: 'Cámara de arquetas', href: '/instrumentos/camara-de-arquetas/' },
      { label: 'Medidor de humedad', href: '/instrumentos/medidor-de-humedad/' },
    ],
  },
  { label: 'Comunidades y empresas', href: '/comunidades-y-empresas/' },
  { label: 'Nosotros', href: '/nosotros/' },
]

/** Parte los hijos de un desplegable en tramos consecutivos con el mismo `grupo`. */
export const segmentosDe = (hijos: NavEnlace[]): SegmentoNav[] =>
  hijos.reduce<SegmentoNav[]>((tramos, enlace) => {
    const ultimo = tramos.at(-1)
    if (ultimo && ultimo.grupo === enlace.grupo) ultimo.enlaces.push(enlace)
    else tramos.push(enlace.grupo ? { grupo: enlace.grupo, enlaces: [enlace] } : { enlaces: [enlace] })
    return tramos
  }, [])
