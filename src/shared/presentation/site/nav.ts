import type { NavItem } from '@/shared/presentation/site/nav.type'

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
      { label: 'Motril', href: '/fontanero-motril/' },
      { label: 'Salobreña', href: '/fontanero-salobrena/' },
      { label: 'Almuñécar', href: '/fontanero-almunecar/' },
      { label: 'La Herradura', href: '/fontanero-la-herradura/' },
      { label: 'Castell de Ferro', href: '/fontanero-castell-de-ferro/' },
      { label: 'Alpujarra', href: '/fontanero-alpujarra/' },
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
