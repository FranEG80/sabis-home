import type { ZonaSlug } from '@/shared/domain/catalogo.type'

export type Sede = {
  id: 'motril' | 'almunecar'
  nombre: string
  calle: string
  codigoPostal: string
  localidad: string
  provincia: 'Granada'
  pais: 'ES'
  mapsUrl: string
  geo: { lat: number; lng: number }
  zonasAtendidas: ZonaSlug[]
}

export type Business = {
  nombreComercial: 'Sabis Home'
  razonSocial: string
  nif: string
  titular: string
  domicilioSocial: string
  cnae: string
  email: string
  whatsapp: { e164: string; display: string }
  sedes: readonly [Sede, Sede]
  horario: { dias: string; abre: string; cierra: string }[]
  redes: string[]
  datosRegistrales: string
  experienciaAnios: 20
}
