import { NOMBRE_ZONA } from '@/shared/domain/catalogo.constants'
import type { Business } from '@/shared/infrastructure/config/business.type'

export type SeccionLlms = {
  titulo: string
  enlaces: { nombre: string; url: string; descripcion: string }[]
}

export const buildLlmsTxt = (b: Business, secciones: SeccionLlms[]): string => {
  const bases = b.sedes.map((s) => `- ${s.localidad}: ${s.zonasAtendidas.map((z) => NOMBRE_ZONA[z]).join(', ')}`)
  const bloques = secciones.map((s) =>
    [`## ${s.titulo}`, '', ...s.enlaces.map((e) => `- [${e.nombre}](${e.url}): ${e.descripcion}`)].join('\n'),
  )
  return (
    [
      `# ${b.nombreComercial}`,
      '',
      '> Fontanería y localización de fugas en Motril, la Costa Tropical y la Alpujarra. Contacto solo por WhatsApp.',
      '',
      '## Dónde trabajamos',
      '',
      'Dos bases de trabajo (no son locales de atención al público):',
      '',
      ...bases,
      '',
      '## Contacto',
      '',
      `- WhatsApp: https://wa.me/${b.whatsapp.e164.replace(/\D/g, '')}`,
      '',
      ...bloques.flatMap((x) => [x, '']),
    ]
      .join('\n')
      .trimEnd() + '\n'
  )
}
