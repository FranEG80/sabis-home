import type { Business } from '@/shared/infrastructure/config/business.type'

export const business: Business = {
  nombreComercial: 'Sabis Home',
  razonSocial: 'Sabis Mantenimiento y Reparaciones, S.L.',
  nif: 'B10679108',
  titular: 'Francisco Rodríguez González',
  domicilioSocial: 'Calle Gabriela Mistral, 14, 18600 Motril (Granada)',
  cnae: '4399',
  email: 'sabislocalizacion@gmail.com',
  whatsapp: { e164: '+34744475415', display: '744 475 415' },
  sedes: [
    {
      id: 'motril',
      nombre: 'Sabis Home Motril',
      codigoPostal: '18600',
      localidad: 'Motril',
      provincia: 'Granada',
      pais: 'ES',
      mapsUrl: 'https://maps.app.goo.gl/PMg7VPBw5P3FF7v37',
      zonasAtendidas: ['motril', 'salobrena', 'castell-de-ferro', 'alpujarra'],
    },
    {
      id: 'almunecar',
      nombre: 'Sabis Home Almuñécar',
      codigoPostal: '18690',
      localidad: 'Almuñécar',
      provincia: 'Granada',
      pais: 'ES',
      mapsUrl: 'https://maps.app.goo.gl/KBWZY1pgyDef3cB2A',
      zonasAtendidas: ['almunecar', 'la-herradura'],
    },
  ],
  horario: [{ dias: 'Lunes a viernes', abre: '08:00', cierra: '18:00' }],
  redes: [],
  datosRegistrales: 'Inscrita en el Registro Mercantil de Granada',
  experienciaAnios: 20,
}
